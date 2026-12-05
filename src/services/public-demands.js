import { collection, getDocs, query, where } from 'firebase/firestore';

export async function listPublicDemands(db) {
  const publicQuery = query(collection(db, 'demandasPublicas'), where('ativo', '==', true));
  const snapshot = await getDocs(publicQuery);
  return snapshot.docs
    .map((item) => item.data())
    .filter((record) => record.ativo === true);
}
