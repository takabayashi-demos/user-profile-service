const { PROFILE_CONSTRAINTS, REQUIRED_PROFILE_FIELDS } = require('./constants');

function validateProfile(body) {
  const errors = [];

  for (const field of REQUIRED_PROFILE_FIELDS) {
    if (!body[field]) {
      errors.push(`${field} is required`);
    }
  }

  if (errors.length > 0) {
    return errors;
  }

  const { name, email } = body;

  if (
    typeof name !== 'string' ||
    name.length < PROFILE_CONSTRAINTS.NAME_MIN_LENGTH ||
    name.length > PROFILE_CONSTRAINTS.NAME_MAX_LENGTH
  ) {
    errors.push(
      `name must be between ${PROFILE_CONSTRAINTS.NAME_MIN_LENGTH} and ${PROFILE_CONSTRAINTS.NAME_MAX_LENGTH} characters`
    );
  }

  if (!email.includes('@')) {
    errors.push('invalid email format');
  }

  return errors;
}

module.exports = { validateProfile };
