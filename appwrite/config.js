// config.js - Option 2
import { Client, Account, Databases, Storage, ID, Query } from "appwrite";

const client = new Client()
  .setEndpoint("https://sgp.cloud.appwrite.io/v1")
  .setProject("ecommerceapp1111");

export const account = new Account(client);
export const databases = new Databases(client); // ✅ Rename back to 'databases'
export const storage = new Storage(client);
export { ID, Query };

export const IDs = {
  database: "adminDB",
  products: "products",
};

export const ADMIN_API_KEY = 'standard_4002c89f717dd62669a5c37428dcd08f4446af49e8c695354f64c47e732f93bbd2d4186783682c5f32aaeb67c6d65797e16878bb10955a0ff53748e2f58734e57dffedfa0fce37310b910cf41634ee3345a2d3558a44690a64e4b58bf8133396c12212c7cc5d6660d11a7d4e75b417f0702f680d5f794cbd50ffd970ab0bbde9';