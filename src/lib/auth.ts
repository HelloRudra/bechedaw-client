import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set");

// Reuse one connection while developing (Next.js reloads files often)
const globalForMongo = globalThis as unknown as { mongoClient?: MongoClient };
const client = globalForMongo.mongoClient ?? new MongoClient(uri);
if (process.env.NODE_ENV !== "production") globalForMongo.mongoClient = client;

const db = client.db(process.env.DB_NAME || "bechedaw");

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),

  emailAndPassword: { enabled: true, minPasswordLength: 6 },

  user: {
    modelName: "users", // use YOUR users collection name
    additionalFields: {
      // input: false means a visitor can NEVER set these from the browser
      role: { type: "string", defaultValue: "user", input: false },
      sellerStatus: { type: "string", required: false, input: false },
      isBanned: { type: "boolean", defaultValue: false, input: false },
      // the only thing the browser may send: "buy" or "sell"
      signupIntent: { type: "string", required: false },
      phone: { type: "string", required: false },
      address: { type: "string", required: false },
      businessName: { type: "string", required: false },
      businessDescription: { type: "string", required: false },
    },
  },

  databaseHooks: {
    user: {
      create: {
        // Runs on the server just before a new user is saved
        before: async (user) => {
          const wantsToSell = user.signupIntent === "sell";
          return {
            data: {
              ...user,
              role: wantsToSell ? "seller" : "user",
              sellerStatus: wantsToSell ? "pending" : undefined,
              isBanned: false,
            },
          };
        },
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        // Keep the token small: only id and email
        definePayload: ({ user }) => ({ id: user.id, email: user.email }),
      },
    }),
    nextCookies(), // must stay last
  ],
});