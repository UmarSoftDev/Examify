const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidEmail = (email) => EMAIL_PATTERN.test(String(email).trim());

module.exports = {
  isValidEmail,
};
