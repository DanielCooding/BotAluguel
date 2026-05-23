import { ObjectId } from "mongodb";
import { getDb } from "../mongo.js";

const collection = () => getDb().collection("products");

function toObjectId(id) {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return new ObjectId(id);
}

export function normalizeProduct(product) {
  if (!product) {
    return null;
  }

  return {
    ...product,
    id: product._id.toString()
  };
}

export async function createProduct(product) {
  const now = new Date();
  const doc = {
    ...product,
    createdAt: now,
    updatedAt: now,
    postedMessages: []
  };

  const result = await collection().insertOne(doc);
  return normalizeProduct({ ...doc, _id: result.insertedId });
}

export async function getProductById(id) {
  const objectId = toObjectId(id);

  if (!objectId) {
    return null;
  }

  return normalizeProduct(await collection().findOne({ _id: objectId }));
}

export async function listProductsBySeller(guildId, sellerId) {
  const products = await collection()
    .find({ guildId, sellerId })
    .sort({ createdAt: -1 })
    .toArray();

  return products.map(normalizeProduct);
}

export async function updateProduct(id, patch) {
  const objectId = toObjectId(id);

  if (!objectId) {
    return null;
  }

  await collection().updateOne(
    { _id: objectId },
    {
      $set: {
        ...patch,
        updatedAt: new Date()
      }
    }
  );

  return getProductById(id);
}

export async function addPostedMessage(id, postedMessage) {
  const objectId = toObjectId(id);

  if (!objectId) {
    return null;
  }

  await collection().updateOne(
    { _id: objectId },
    {
      $push: {
        postedMessages: {
          ...postedMessage,
          postedAt: new Date()
        }
      },
      $set: {
        updatedAt: new Date()
      }
    }
  );
}
