import { type Db, MongoClient } from "mongodb";

export function criarClienteMongo(uri: string): MongoClient {
  return new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
}

export async function garantirIndicesMongo(banco: Db): Promise<void> {
  const colecoesNotif = await banco.listCollections({ name: "notificacoes" }).toArray();
  if (colecoesNotif.length > 0) {
    await banco.collection("notificacoes").drop();
  }
  await banco
    .collection("logs_atividade")
    .createIndex({ usuario_id: 1, criado_em: -1 });
}
