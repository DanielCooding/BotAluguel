export const customIds = {
  configFieldSelect: "config:field",
  configValueSelect: (field) => `config:value:${field}`,
  createStatusSelect: (status, type, sellerId) => `create:status:${status}:${type}:${sellerId}`,
  createTypeSelect: (status, type, sellerId) => `create:type:${status}:${type}:${sellerId}`,
  createSellerSelect: (status, type, sellerId) => `create:seller:${status}:${type}:${sellerId}`,
  createOpenModal: (status, type, sellerId) => `create:modal:${status}:${type}:${sellerId}`,
  createSubmitModal: (status, type, sellerId) => `create:submit:${status}:${type}:${sellerId}`,
  productsSelect: "products:select",
  productEdit: (productId) => `product:edit:${productId}`,
  productPause: (productId) => `product:pause:${productId}`,
  productActivate: (productId) => `product:activate:${productId}`,
  productPost: (productId) => `product:post:${productId}`,
  productStatus: (productId) => `product:status:${productId}`,
  productEditModal: (productId) => `product:editModal:${productId}`,
  cartOpen: (productId) => `cart:open:${productId}`,
  cartFinalize: (cartId) => `cart:finalize:${cartId}`,
  cartCancel: (cartId) => `cart:cancel:${cartId}`,
  cartTranscript: (cartId) => `cart:transcript:${cartId}`
};

export function splitCustomId(customId) {
  return customId.split(":");
}
