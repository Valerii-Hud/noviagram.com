import bcrypt from 'bcryptjs';

const passwordHelper = {
  async isPasswordCorrect(password: string, passwordHash: string) {
    const isCorrect = await bcrypt.compare(password, passwordHash);
    return isCorrect;
  },
};

export default passwordHelper;
