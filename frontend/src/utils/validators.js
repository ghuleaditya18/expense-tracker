export const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
export const NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]{1,99}$/
export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`])\S{8,128}$/
export const CATEGORY_NAME_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s&/-]{1,49}$/
export const TITLE_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s.,&'()/_-]{1,149}$/
export const AMOUNT_REGEX = /^(?!0+(?:\.0{1,2})?$)\d+(?:\.\d{1,2})?$/
export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/

export function validateEmail(value) {
  const cleaned = String(value || '').trim()
  if (!cleaned) return 'Email is required'
  if (!EMAIL_REGEX.test(cleaned)) {
    return 'Enter a valid email address (e.g. name@example.com)'
  }
  return ''
}

export function validateName(value) {
  const cleaned = String(value || '').trim()
  if (!cleaned) return 'Full name is required'
  if (!NAME_REGEX.test(cleaned)) {
    return "Name must be 2–100 characters, starting with a letter (letters, spaces, ., ', -)"
  }
  return ''
}

export function getPasswordChecks(password = '') {
  return {
    minLength: password.length >= 8 && password.length <= 128,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]/.test(password),
    noSpaces: !/\s/.test(password),
  }
}

export function validatePassword(value) {
  if (!value) return 'Password is required'
  if (!PASSWORD_REGEX.test(value)) {
    return 'Password must be 8+ chars with uppercase, lowercase, number, special char, and no spaces'
  }
  return ''
}

export function validateCategoryName(value) {
  const cleaned = String(value || '').trim()
  if (!cleaned) return 'Category name is required'
  if (!CATEGORY_NAME_REGEX.test(cleaned)) {
    return 'Use 2–50 characters (letters, numbers, spaces, &, /, -)'
  }
  return ''
}

export function validateExpenseFields({ title, amount, date }) {
  const errors = {}
  const cleanedTitle = String(title || '').trim()
  if (!cleanedTitle) {
    errors.title = 'Title is required'
  } else if (!TITLE_REGEX.test(cleanedTitle)) {
    errors.title = 'Title must be 2–150 characters starting with a letter or number'
  }

  const amountStr = String(amount ?? '').trim()
  if (!amountStr) {
    errors.amount = 'Amount is required'
  } else if (!AMOUNT_REGEX.test(amountStr)) {
    errors.amount = 'Enter a positive amount with up to 2 decimal places'
  }

  if (!date || !DATE_REGEX.test(String(date))) {
    errors.date = 'Select a valid date (YYYY-MM-DD)'
  }

  return errors
}

export function validateBudgetValue(value) {
  const cleaned = String(value ?? '').trim()
  if (!cleaned) return ''
  if (!AMOUNT_REGEX.test(cleaned)) {
    return 'Enter a positive budget with up to 2 decimal places'
  }
  return ''
}

export function extractApiError(err, fallback = 'Request failed') {
  const detail = err?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((item) => item?.msg).filter(Boolean).join('. ') || fallback
  }
  return fallback
}
