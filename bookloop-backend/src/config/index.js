require('dotenv').config();
const { z } = require('zod');

const environmentSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    MONGO_URI: z
      .string()
      .trim()
      .min(1)
      .refine((value) => /^mongodb(?:\+srv)?:\/\//.test(value), 'must be a MongoDB URI'),
    ACCESS_TOKEN_SECRET: z.string().min(1),
    ACCESS_TOKEN_EXPIRY: z.string().min(1).default('15m'),
    REFRESH_TOKEN_SECRET: z.string().min(1),
    REFRESH_TOKEN_EXPIRY: z.string().min(1).default('7d'),
    CLIENT_URL: z.string().url().default('http://localhost:5173'),
    CLOUDINARY_CLOUD_NAME: z.string().default(''),
    CLOUDINARY_API_KEY: z.string().default(''),
    CLOUDINARY_API_SECRET: z.string().default(''),
  })
  .superRefine((environment, context) => {
    const cloudinaryValues = [
      environment.CLOUDINARY_CLOUD_NAME,
      environment.CLOUDINARY_API_KEY,
      environment.CLOUDINARY_API_SECRET,
    ];
    if (cloudinaryValues.some(Boolean) && !cloudinaryValues.every(Boolean)) {
      context.addIssue({
        code: 'custom',
        path: ['CLOUDINARY_CLOUD_NAME'],
        message: 'Cloudinary credentials must be provided together',
      });
    }

    if (environment.NODE_ENV === 'production') {
      for (const key of ['ACCESS_TOKEN_SECRET', 'REFRESH_TOKEN_SECRET']) {
        if (environment[key].length < 32) {
          context.addIssue({
            code: 'custom',
            path: [key],
            message: 'must be at least 32 characters in production',
          });
        }
      }
    }
  });

const parsedEnvironment = environmentSchema.safeParse(process.env);
if (!parsedEnvironment.success) {
  const details = parsedEnvironment.error.issues
    .map((issue) => `${issue.path.join('.') || 'environment'}: ${issue.message}`)
    .join('\n - ');
  throw new Error(`Invalid environment configuration:\n - ${details}`);
}

const environment = parsedEnvironment.data;

module.exports = {
  env: environment.NODE_ENV,
  port: environment.PORT,
  mongoUri: environment.MONGO_URI,
  clientUrl: environment.CLIENT_URL,
  cloudinaryConfigured: Boolean(environment.CLOUDINARY_CLOUD_NAME),
  jwt: {
    accessSecret: environment.ACCESS_TOKEN_SECRET,
    accessExpiry: environment.ACCESS_TOKEN_EXPIRY,
    refreshSecret: environment.REFRESH_TOKEN_SECRET,
    refreshExpiry: environment.REFRESH_TOKEN_EXPIRY,
  },
  cloudinary: {
    cloudName: environment.CLOUDINARY_CLOUD_NAME,
    apiKey: environment.CLOUDINARY_API_KEY,
    apiSecret: environment.CLOUDINARY_API_SECRET,
  },
};
