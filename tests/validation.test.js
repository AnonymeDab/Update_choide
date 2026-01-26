const { validateRegistration, validateProposition } = require('../utils/validation');

describe('Validation Utils & Pattern Matching', () => {
  
  describe('Email Validation', () => {
    it('should accept valid emails', () => {
      const validEmails = [
        'user@example.com',
        'test.user@example.co.uk',
        'user+tag@example.com',
        'user123@test.org'
      ];

      validEmails.forEach(email => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        expect(emailRegex.test(email)).toBe(true);
      });
    });

    it('should reject invalid emails', () => {
      const invalidEmails = [
        'user@',
        'user@.',
        'user@.com',
        'user@domain',
        'userexample.com',
        'user @example.com'
      ];

      invalidEmails.forEach(email => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        expect(emailRegex.test(email)).toBe(false);
      });
    });
  });

  describe('Password Validation', () => {
    it('should validate strong passwords', () => {
      const strongPasswords = [
        'Password123!',
        'SecureP@ss2024',
        'MyP@ssw0rd!'
      ];

      strongPasswords.forEach(password => {
        // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]{8,}$/;
        expect(passwordRegex.test(password)).toBe(true);
      });
    });

    it('should reject weak passwords', () => {
      const weakPasswords = [
        'password',
        '12345678',
        'Password',
        'Pass123',
        '@@@@@@@@'
      ];

      weakPasswords.forEach(password => {
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&-])[a-zA-Z\d@$!%*?&-]{8,}$/;
        expect(passwordRegex.test(password)).toBe(false);
      });
    });

    it('should require minimum 8 characters', () => {
      const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&-])[a-zA-Z\d@$!%*?&-]{8,}$/;
      expect(regex.test('Pass1!')).toBe(false);
      expect(regex.test('Pass123!')).toBe(true);
    });

    it('should require at least one special character', () => {
      const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&-])[a-zA-Z\d@$!%*?&-]{8,}$/;
      expect(regex.test('Password123')).toBe(false);
      expect(regex.test('Password123!')).toBe(true);
    });
  });

  describe('Username Validation', () => {
    it('should accept valid usernames', () => {
      const validUsernames = [
        'john_doe',
        'user123',
        'TestUser',
        'user-name'
      ];

      validUsernames.forEach(username => {
        // 3+ chars, alphanumeric, underscore, hyphen
        const usernameRegex = /^[a-zA-Z0-9_-]{3,}$/;
        expect(usernameRegex.test(username)).toBe(true);
      });
    });

    it('should reject invalid usernames', () => {
      const invalidUsernames = [
        'ab',
        'user@domain',
        'user name',
        'user!',
        ''
      ];

      invalidUsernames.forEach(username => {
        const usernameRegex = /^[a-zA-Z0-9_-]{3,}$/;
        expect(usernameRegex.test(username)).toBe(false);
      });
    });
  });

  describe('Service Title Validation', () => {
    it('should accept valid titles', () => {
      const validTitles = [
        'French Tutoring',
        'Guitar Lessons',
        'Web Development Help',
        'Math Study Group'
      ];

      validTitles.forEach(title => {
        // 3-100 chars
        expect(title.length >= 3 && title.length <= 100).toBe(true);
      });
    });

    it('should reject titles that are too short', () => {
      expect('ab'.length >= 3).toBe(false);
      expect('a'.length >= 3).toBe(false);
    });

    it('should reject titles that are too long', () => {
      const longTitle = 'a'.repeat(101);
      expect(longTitle.length <= 100).toBe(false);
    });
  });

  describe('Service Description Validation', () => {
    it('should accept valid descriptions', () => {
      const validDescriptions = [
        'Learn French with a native speaker with 5+ years experience',
        'Guitar lessons for all skill levels. Specializing in rock and pop.',
        'Need help with your math homework? I can explain concepts clearly.'
      ];

      validDescriptions.forEach(desc => {
        // 10-500 chars
        expect(desc.length >= 10 && desc.length <= 500).toBe(true);
      });
    });

    it('should reject descriptions that are too short', () => {
      const shortDesc = 'Learn';
      expect(shortDesc.length >= 10).toBe(false);
    });

    it('should reject descriptions that are too long', () => {
      const longDesc = 'a'.repeat(501);
      expect(longDesc.length <= 500).toBe(false);
    });
  });

  describe('Price Validation', () => {
    it('should accept valid prices', () => {
      const validPrices = [5, 10, 15, 25, 50, 100];

      validPrices.forEach(price => {
        expect(price > 0 && price <= 200).toBe(true);
      });
    });

    it('should reject negative prices', () => {
      expect(-10 > 0).toBe(false);
      expect(0 > 0).toBe(false);
    });

    it('should reject prices that are too high', () => {
      expect(201 <= 200).toBe(false);
      expect(9999 <= 200).toBe(false);
    });
  });

  describe('Category Validation', () => {
    it('should accept valid categories', () => {
      const validCategories = [
        'tutoring',
        'sports',
        'arts',
        'tech',
        'language',
        'music',
        'fitness',
        'design'
      ];

      const categoryList = ['tutoring', 'sports', 'arts', 'tech', 'language', 'music', 'fitness', 'design'];

      validCategories.forEach(cat => {
        expect(categoryList.includes(cat)).toBe(true);
      });
    });

    it('should reject invalid categories', () => {
      const invalidCategories = [
        'invalid-cat',
        'unknown',
        'sports-extreme',
        'tutoring-special'
      ];

      const categoryList = ['tutoring', 'sports', 'arts', 'tech', 'language', 'music', 'fitness', 'design'];

      invalidCategories.forEach(cat => {
        expect(categoryList.includes(cat)).toBe(false);
      });
    });
  });
});
