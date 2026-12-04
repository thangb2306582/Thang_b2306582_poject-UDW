const LEGACY_CART_KEY = 'readerBorrowCart';

export const getReaderBorrowCartKey = (user) => {
  const identity = user?.maDocGia ?? user?._id ?? user?.id ?? user?.email;
  const normalizedIdentity = String(identity ?? 'anonymous').trim().toLowerCase();
  return `readerBorrowCart:${normalizedIdentity}`;
};

export const loadReaderBorrowCart = (user) => {
  // The old shared key has no owner, so it cannot be safely assigned to an account.
  localStorage.removeItem(LEGACY_CART_KEY);
  try {
    const cart = JSON.parse(localStorage.getItem(getReaderBorrowCartKey(user)) || '[]');
    return Array.isArray(cart) ? cart : [];
  } catch (_) {
    return [];
  }
};
