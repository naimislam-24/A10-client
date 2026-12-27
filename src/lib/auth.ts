// import { betterAuth } from "better-auth";
// import { MongoClient } from "mongodb";
// import { mongodbAdapter } from "@better-auth/mongo-adapter";

// const client = new MongoClient(process.env.MONGODB_URI as string);
// const db = client.db("caresync");

// export const auth = betterAuth({
//   database: mongodbAdapter(db, {
//     client,
//   }),
//   user: {
//     additionalFields: {
//       role: {
//         type: ["admin", "patient", "doctor"],
//         input: true,
//         defaultValue: "patient",
//       },
//     },
//   },
//   emailAndPassword: {
//     enabled: true,
//   },
// });

// import { betterAuth } from "better-auth";
// import { MongoClient } from "mongodb";
// import { mongodbAdapter } from "@better-auth/mongo-adapter";

// const client = new MongoClient(process.env.MONGODB_URI as string);
// const db = client.db("caresync");

// export const auth = betterAuth({
//   database: mongodbAdapter(db, {
//     client,
//   }),

//   user: {
//     additionalFields: {
//       role: {
//         type: "string",
//         required: true,
//         defaultValue: "patient",
//         input: true,
//       },
//     },
//   },

//   emailAndPassword: {
//     enabled: true,
//   },
// });

import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db("caresync");

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "patient",
        input: true,
      },

      phone: {
        type: "string",
        required: false,
        input: true,
      },

      // Short profile biography, edited from Profile Settings via PATCH /api/profile.
      bio: {
        type: "string",
        required: false,
        input: false,
        defaultValue: "",
      },

      department: {
        type: "string",
        required: false,
        input: true,
      },

      specialtyTitle: {
        type: "string",
        required: false,
        input: true,
      },

      licenseNumber: {
        type: "string",
        required: false,
        input: true,
      },

      consultationFee: {
        type: "string",
        required: false,
        input: true,
      },

      clinic: {
        type: "string",
        required: false,
        input: true,
      },

      city: {
        type: "string",
        required: false,
        input: true,
      },

      verificationStatus: {
        type: "string",
        required: false,
        defaultValue: "pending",
        input: false,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
  },

  // Issues real JWTs at GET /api/auth/token so API clients can send
  // `Authorization: Bearer <jwt>` (used by src/services/slot.service.ts).
  plugins: [jwt()],
});
