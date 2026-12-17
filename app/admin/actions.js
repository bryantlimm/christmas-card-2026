"use server";

export async function checkPassword(password) {
  return password === process.env.ADMIN_PASSWORD;
}