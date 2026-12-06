import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { unitScope } from './unit-hierarchy.js';

export const ACCESS_PROFILES = ['ADMINISTRADOR', 'GESTOR', 'COORDENADOR'];

/** Monta o perfil de acesso; para perfis não administradores, as unidades vêm da hierarquia. */
export function buildAccessProfile(input, unitRecords) {
  const uid = String(input.uid ?? '').trim();
  const nome = String(input.nome ?? '').trim();
  const email = String(input.email ?? '').trim();
  const perfil = input.perfil;
  const unidadeBase = String(input.unidadeBase ?? '').trim();

  if (!uid || /[/\s]/.test(uid)) throw new Error('Informe o UID da conta do Firebase Authentication.');
  if (!nome) throw new Error('Informe o nome do usuário.');
  if (!ACCESS_PROFILES.includes(perfil)) throw new Error('Perfil inválido.');
  const scoped = perfil !== 'ADMINISTRADOR';
  if (scoped && !unidadeBase) throw new Error('Informe a unidade do usuário para este perfil.');

  return {
    uid,
    data: {
      nome,
      email,
      perfil,
      unidadeId: scoped ? unidadeBase : null,
      unidadesPermitidas: scoped ? unitScope(unidadeBase, unitRecords) : [],
      ativo: input.ativo !== false,
      precisaTrocarSenha: input.precisaTrocarSenha === true
    }
  };
}

export function createAccessProfilesService(db) {
  async function list() {
    const snapshot = await getDocs(collection(db, 'perfisAcesso'));
    return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
  }

  function stageSave(batch, uid, data, createdAt, adminId, action) {
    batch.set(doc(db, 'perfisAcesso', uid), {
      ...data,
      createdAt: createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    batch.set(doc(collection(db, 'auditoria')), {
      acao: action,
      colecao: 'perfisAcesso',
      registroId: uid,
      usuarioId: adminId,
      detalhes: { perfil: data.perfil },
      createdAt: serverTimestamp()
    });
  }

  async function save(input, unitRecords, adminId) {
    const { uid, data } = buildAccessProfile(input, unitRecords);
    const existing = await getDoc(doc(db, 'perfisAcesso', uid));
    if (existing.exists()) data.precisaTrocarSenha = existing.data().precisaTrocarSenha === true;
    const batch = writeBatch(db);
    stageSave(
      batch,
      uid,
      data,
      existing.exists() ? existing.data().createdAt : serverTimestamp(),
      adminId,
      existing.exists() ? 'ATUALIZAR_PERFIL' : 'CRIAR_PERFIL'
    );
    await batch.commit();
    return uid;
  }

  /** Recalcula unidadesPermitidas após alterações na hierarquia, preservando os demais campos. */
  async function recalculateScopes(unitRecords, adminId) {
    const profiles = await list();
    let updated = 0;
    for (const profile of profiles) {
      if (profile.perfil === 'ADMINISTRADOR' || !profile.unidadeId || profile.id === adminId) continue;
      const scope = unitScope(profile.unidadeId, unitRecords);
      const current = Array.isArray(profile.unidadesPermitidas) ? profile.unidadesPermitidas : [];
      if (scope.length === current.length && scope.every((unit) => current.includes(unit))) continue;
      const batch = writeBatch(db);
      stageSave(
        batch,
        profile.id,
        {
          nome: profile.nome,
          email: profile.email ?? '',
          perfil: profile.perfil,
          unidadeId: profile.unidadeId,
          unidadesPermitidas: scope,
          ativo: profile.ativo === true,
          precisaTrocarSenha: profile.precisaTrocarSenha === true
        },
        profile.createdAt,
        adminId,
        'RECALCULAR_ESCOPO'
      );
      await batch.commit();
      updated += 1;
    }
    return updated;
  }

  return { list, save, recalculateScopes };
}
