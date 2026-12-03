import "server-only";

const IMAGE_FRAGMENT = /* GraphQL */ `
  fragment ImageFields on Image {
    url
    altText
    width
    height
  }
`;

const MONEY_FRAGMENT = /* GraphQL */ `
  fragment MoneyFields on MoneyV2 {
    amount
    currencyCode
  }
`;

const PRODUCT_CARD_FRAGMENT = /* GraphQL */ `
  fragment ProductCardFields on Product {
    id
    handle
    title
    availableForSale
    productType
    vendor
    tags
    priceRange {
      minVariantPrice {
        ...MoneyFields
      }
      maxVariantPrice {
        ...MoneyFields
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        ...MoneyFields
      }
      maxVariantPrice {
        ...MoneyFields
      }
    }
    featuredImage {
      ...ImageFields
    }
    images(first: 2) {
      edges {
        node {
          ...ImageFields
        }
      }
    }
    variants(first: 1) {
      edges {
        node {
          id
          title
          availableForSale
          price {
            ...MoneyFields
          }
          compareAtPrice {
            ...MoneyFields
          }
        }
      }
    }
  }
`;

const PRODUCT_DETAIL_FRAGMENT = /* GraphQL */ `
  fragment ProductDetailFields on Product {
    id
    handle
    title
    description
    descriptionHtml
    availableForSale
    productType
    vendor
    tags
    seo {
      title
      description
    }
    options {
      id
      name
      values
    }
    priceRange {
      minVariantPrice {
        ...MoneyFields
      }
      maxVariantPrice {
        ...MoneyFields
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        ...MoneyFields
      }
      maxVariantPrice {
        ...MoneyFields
      }
    }
    featuredImage {
      ...ImageFields
    }
    images(first: 20) {
      edges {
        node {
          ...ImageFields
        }
      }
    }
    variants(first: 100) {
      edges {
        node {
          id
          title
          availableForSale
          selectedOptions {
            name
            value
          }
          price {
            ...MoneyFields
          }
          compareAtPrice {
            ...MoneyFields
          }
          image {
            ...ImageFields
          }
        }
      }
    }
    collections(first: 5) {
      edges {
        node {
          id
          handle
          title
        }
      }
    }
  }
`;

const COLLECTION_FRAGMENT = /* GraphQL */ `
  fragment CollectionFields on Collection {
    id
    handle
    title
    description
    descriptionHtml
    seo {
      title
      description
    }
    image {
      ...ImageFields
    }
  }
`;

const CART_FRAGMENT = /* GraphQL */ `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    note
    cost {
      subtotalAmount {
        ...MoneyFields
      }
      totalAmount {
        ...MoneyFields
      }
      totalTaxAmount {
        ...MoneyFields
      }
    }
    lines(first: 100) {
      edges {
        node {
          id
          quantity
          cost {
            totalAmount {
              ...MoneyFields
            }
            amountPerQuantity {
              ...MoneyFields
            }
          }
          merchandise {
            ... on ProductVariant {
              id
              title
              availableForSale
              price {
                ...MoneyFields
              }
              compareAtPrice {
                ...MoneyFields
              }
              selectedOptions {
                name
                value
              }
              image {
                ...ImageFields
              }
              product {
                id
                handle
                title
                featuredImage {
                  ...ImageFields
                }
              }
            }
          }
        }
      }
    }
  }
`;

function getShopifyConfig() {
  const rawDomain = process.env.SHOPIFY_STORE_DOMAIN?.trim();
  const storefrontToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN?.trim();
  const apiVersion = process.env.SHOPIFY_API_VERSION?.trim() || "2025-01";

  if (!rawDomain || !storefrontToken) {
    throw new Error(
      "Missing required Shopify server configuration in environment variables."
    );
  }

  const domain = rawDomain
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");

  return {
    endpoint: `https://${domain}/api/${apiVersion}/graphql.json`,
    storefrontToken,
  };
}

/**
 * Execute a server-side GraphQL request against the Shopify Storefront API.
 */
async function shopifyFetch({
  query,
  variables = {},
  cache,
  revalidate = 60,
  tags,
}) {
  const { endpoint, storefrontToken } = getShopifyConfig();

  const fetchOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storefrontToken,
    },
    body: JSON.stringify({ query, variables }),
  };

  if (cache) {
    fetchOptions.cache = cache;
  } else {
    fetchOptions.next = {
      revalidate,
      ...(tags?.length ? { tags } : {}),
    };
  }

  const response = await fetch(endpoint, fetchOptions);

  if (!response.ok) {
    throw new Error(`Shopify Storefront API request failed (${response.status}).`);
  }

  const payload = await response.json();

  if (payload.errors?.length) {
    const messages = payload.errors
      .map((err) => err?.message || "Unknown GraphQL error")
      .join("; ");
    throw new Error(`Shopify Storefront GraphQL error: ${messages}`);
  }

  return payload.data;
}

function removeEdgesAndNodes(connection) {
  if (!connection?.edges) return [];
  return connection.edges.map((edge) => edge.node).filter(Boolean);
}

function normalizeProduct(product) {
  if (!product) return null;

  return {
    ...product,
    images: removeEdgesAndNodes(product.images),
    variants: removeEdgesAndNodes(product.variants),
    collections: removeEdgesAndNodes(product.collections),
  };
}

function normalizeCollection(collection) {
  if (!collection) return null;

  return {
    ...collection,
    products: collection.products
      ? {
          items: removeEdgesAndNodes(collection.products).map(normalizeProduct),
          pageInfo: collection.products.pageInfo,
        }
      : undefined,
  };
}

function normalizeCart(cart) {
  if (!cart) return null;

  const lines = removeEdgesAndNodes(cart.lines).map((line) => ({
    id: line.id,
    quantity: line.quantity,
    cost: line.cost,
    merchandise: {
      ...line.merchandise,
      image:
        line.merchandise?.image ||
        line.merchandise?.product?.featuredImage ||
        null,
    },
  }));

  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity ?? 0,
    note: cart.note ?? "",
    cost: cart.cost,
    lines,
  };
}

/**
 * Retrieve shop metadata (name, description) for storefront branding.
 */
export async function getShopInfo() {
  const query = /* GraphQL */ `
    query ShopInfo {
      shop {
        name
        description
        primaryDomain {
          url
        }
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    revalidate: 300,
    tags: ["shop"],
  });

  return data?.shop || { name: "Storefront", description: "" };
}

/**
 * List products with optional search query, sorting, and forward/backward cursor pagination.
 */
export async function getProducts({
  first = 12,
  after = null,
  last = null,
  before = null,
  sortKey = "CREATED_AT",
  reverse = true,
  query: searchQuery = "",
} = {}) {
  const isBackward = Boolean(before);
  const pageSize = isBackward ? last || first : first;

  const query = /* GraphQL */ `
    ${IMAGE_FRAGMENT}
    ${MONEY_FRAGMENT}
    ${PRODUCT_CARD_FRAGMENT}
    query GetProducts(
      $first: Int
      $after: String
      $last: Int
      $before: String
      $sortKey: ProductSortKeys
      $reverse: Boolean
      $query: String
    ) {
      products(
        first: $first
        after: $after
        last: $last
        before: $before
        sortKey: $sortKey
        reverse: $reverse
        query: $query
      ) {
        pageInfo {
          hasNextPage
          hasPreviousPage
          startCursor
          endCursor
        }
        edges {
          cursor
          node {
            ...ProductCardFields
          }
        }
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    variables: {
      first: isBackward ? null : pageSize,
      after: isBackward ? null : after || null,
      last: isBackward ? pageSize : null,
      before: isBackward ? before : null,
      sortKey,
      reverse,
      query: searchQuery || null,
    },
    revalidate: 60,
    tags: ["products"],
  });

  const connection = data?.products;
  return {
    products: removeEdgesAndNodes(connection).map(normalizeProduct),
    pageInfo: connection?.pageInfo || {
      hasNextPage: false,
      hasPreviousPage: false,
      startCursor: null,
      endCursor: null,
    },
  };
}

/**
 * Fetch a single product and all variants/options by its handle.
 */
export async function getProductByHandle(handle) {
  if (!handle) return null;

  const query = /* GraphQL */ `
    ${IMAGE_FRAGMENT}
    ${MONEY_FRAGMENT}
    ${PRODUCT_DETAIL_FRAGMENT}
    query GetProductByHandle($handle: String!) {
      product(handle: $handle) {
        ...ProductDetailFields
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    variables: { handle },
    revalidate: 60,
    tags: [`product:${handle}`],
  });

  return normalizeProduct(data?.product);
}

/**
 * Fetch Shopify-native related product recommendations for a product ID.
 */
export async function getProductRecommendations(productId) {
  if (!productId) return [];

  const query = /* GraphQL */ `
    ${IMAGE_FRAGMENT}
    ${MONEY_FRAGMENT}
    ${PRODUCT_CARD_FRAGMENT}
    query GetProductRecommendations($productId: ID!) {
      productRecommendations(productId: $productId) {
        ...ProductCardFields
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    variables: { productId },
    revalidate: 120,
  });

  return (data?.productRecommendations || []).map(normalizeProduct);
}

/**
 * Retrieve collections from Shopify with forward/backward cursor pagination.
 */
export async function getCollections({
  first = 12,
  after = null,
  last = null,
  before = null,
} = {}) {
  const isBackward = Boolean(before);
  const pageSize = isBackward ? last || first : first;

  const query = /* GraphQL */ `
    ${IMAGE_FRAGMENT}
    ${COLLECTION_FRAGMENT}
    query GetCollections(
      $first: Int
      $after: String
      $last: Int
      $before: String
    ) {
      collections(
        first: $first
        after: $after
        last: $last
        before: $before
      ) {
        pageInfo {
          hasNextPage
          hasPreviousPage
          startCursor
          endCursor
        }
        edges {
          cursor
          node {
            ...CollectionFields
          }
        }
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    variables: {
      first: isBackward ? null : pageSize,
      after: isBackward ? null : after || null,
      last: isBackward ? pageSize : null,
      before: isBackward ? before : null,
    },
    revalidate: 60,
    tags: ["collections"],
  });

  const connection = data?.collections;
  return {
    collections: removeEdgesAndNodes(connection).map(normalizeCollection),
    pageInfo: connection?.pageInfo || {
      hasNextPage: false,
      hasPreviousPage: false,
      startCursor: null,
      endCursor: null,
    },
  };
}

/**
 * Retrieve collection metadata by handle without fetching products.
 */
export async function getCollectionByHandle(handle) {
  if (!handle) return null;

  const query = /* GraphQL */ `
    ${IMAGE_FRAGMENT}
    ${COLLECTION_FRAGMENT}
    query GetCollectionByHandle($handle: String!) {
      collection(handle: $handle) {
        ...CollectionFields
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    variables: { handle },
    revalidate: 60,
    tags: [`collection:${handle}`],
  });

  return normalizeCollection(data?.collection);
}

/**
 * Retrieve a collection by handle along with its paginated products.
 */
export async function getCollectionProducts({
  handle,
  first = 12,
  after = null,
  last = null,
  before = null,
  sortKey = "COLLECTION_DEFAULT",
  reverse = false,
} = {}) {
  if (!handle) return null;

  const isBackward = Boolean(before);
  const pageSize = isBackward ? last || first : first;

  const query = /* GraphQL */ `
    ${IMAGE_FRAGMENT}
    ${MONEY_FRAGMENT}
    ${COLLECTION_FRAGMENT}
    ${PRODUCT_CARD_FRAGMENT}
    query GetCollectionProducts(
      $handle: String!
      $first: Int
      $after: String
      $last: Int
      $before: String
      $sortKey: ProductCollectionSortKeys
      $reverse: Boolean
    ) {
      collection(handle: $handle) {
        ...CollectionFields
        products(
          first: $first
          after: $after
          last: $last
          before: $before
          sortKey: $sortKey
          reverse: $reverse
        ) {
          pageInfo {
            hasNextPage
            hasPreviousPage
            startCursor
            endCursor
          }
          edges {
            cursor
            node {
              ...ProductCardFields
            }
          }
        }
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    variables: {
      handle,
      first: isBackward ? null : pageSize,
      after: isBackward ? null : after || null,
      last: isBackward ? pageSize : null,
      before: isBackward ? before : null,
      sortKey,
      reverse,
    },
    revalidate: 60,
    tags: [`collection:${handle}`],
  });

  return normalizeCollection(data?.collection);
}

function assertNoUserErrors(userErrors) {
  if (userErrors?.length) {
    const message = userErrors
      .map((err) => err?.message || "Cart operation failed")
      .join("; ");
    throw new Error(message);
  }
}

/**
 * Create a new Shopify cart, optionally seeded with initial line items.
 */
export async function createCart(lines = []) {
  const query = /* GraphQL */ `
    ${IMAGE_FRAGMENT}
    ${MONEY_FRAGMENT}
    ${CART_FRAGMENT}
    mutation CartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    variables: {
      input: {
        lines: lines.map((line) => ({
          merchandiseId: line.merchandiseId,
          quantity: line.quantity ?? 1,
        })),
      },
    },
    cache: "no-store",
  });

  assertNoUserErrors(data?.cartCreate?.userErrors);
  return normalizeCart(data?.cartCreate?.cart);
}

/**
 * Retrieve an existing Shopify cart by ID. Returns null if expired or completed.
 */
export async function getCart(cartId) {
  if (!cartId) return null;

  const query = /* GraphQL */ `
    ${IMAGE_FRAGMENT}
    ${MONEY_FRAGMENT}
    ${CART_FRAGMENT}
    query GetCart($cartId: ID!) {
      cart(id: $cartId) {
        ...CartFields
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    variables: { cartId },
    cache: "no-store",
  });

  return normalizeCart(data?.cart);
}

/**
 * Add line items to an existing Shopify cart.
 */
export async function addToCart(cartId, lines) {
  const query = /* GraphQL */ `
    ${IMAGE_FRAGMENT}
    ${MONEY_FRAGMENT}
    ${CART_FRAGMENT}
    mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    variables: {
      cartId,
      lines: lines.map((line) => ({
        merchandiseId: line.merchandiseId,
        quantity: line.quantity ?? 1,
      })),
    },
    cache: "no-store",
  });

  assertNoUserErrors(data?.cartLinesAdd?.userErrors);
  return normalizeCart(data?.cartLinesAdd?.cart);
}

/**
 * Update quantities for existing line items in a Shopify cart.
 */
export async function updateCartLines(cartId, lines) {
  const query = /* GraphQL */ `
    ${IMAGE_FRAGMENT}
    ${MONEY_FRAGMENT}
    ${CART_FRAGMENT}
    mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    variables: {
      cartId,
      lines: lines.map((line) => ({
        id: line.id,
        quantity: line.quantity,
      })),
    },
    cache: "no-store",
  });

  assertNoUserErrors(data?.cartLinesUpdate?.userErrors);
  return normalizeCart(data?.cartLinesUpdate?.cart);
}

/**
 * Remove line items from a Shopify cart.
 */
export async function removeFromCart(cartId, lineIds) {
  const query = /* GraphQL */ `
    ${IMAGE_FRAGMENT}
    ${MONEY_FRAGMENT}
    ${CART_FRAGMENT}
    mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart {
          ...CartFields
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const data = await shopifyFetch({
    query,
    variables: { cartId, lineIds },
    cache: "no-store",
  });

  assertNoUserErrors(data?.cartLinesRemove?.userErrors);
  return normalizeCart(data?.cartLinesRemove?.cart);
}
