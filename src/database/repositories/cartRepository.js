import { ObjectId } from "mongodb";
import { getDb } from "../mongo.js";

const collection = () => getDb().collection("carts");

function toObjectId(id) {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return new ObjectId(id);
}

export function normalizeCart(cart) {
  if (!cart) {
    return null;
  }

  return {
    ...cart,
    id: cart._id.toString()
  };
}

export async function createCart(cart) {
  const now = new Date();
  const doc = {
    ...cart,
    status: "open",
    createdAt: now,
    updatedAt: now
  };

  const result = await collection().insertOne(doc);
  return normalizeCart({ ...doc, _id: result.insertedId });
}

export async function getCartById(id) {
  const objectId = toObjectId(id);

  if (!objectId) {
    return null;
  }

  return normalizeCart(await collection().findOne({ _id: objectId }));
}

export async function getOpenCart({ guildId, customerId, productId }) {
  return normalizeCart(await collection().findOne({ guildId, customerId, productId, status: "open" }));
}

export async function updateCart(id, patch) {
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

  return getCartById(id);
}
