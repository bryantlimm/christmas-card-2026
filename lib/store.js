import { initializeApp, getApps } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Without Firebase keys the app runs in demo mode (saved in this browser only).
export const isDemo = !config.projectId;

export const IDS = ["1", "2", "3", "4", "5"];
const EMPTY = { name: "", question: "", answer: "", message: "", note: "" };

function db() {
  return getFirestore(getApps()[0] || initializeApp(config));
}

export async function loadFriends() {
  return Promise.all(
    IDS.map(async (id) => {
      let data;
      if (isDemo) {
        data = JSON.parse(localStorage.getItem(`friend-${id}`) || "null");
      } else {
        data = (await getDoc(doc(db(), "friends", id))).data();
      }
      return { ...EMPTY, ...data, id };
    })
  );
}

export async function saveFriend({ id, name, question, answer, message, note }) {
  const data = { name, question, answer, message, note };
  if (isDemo) localStorage.setItem(`friend-${id}`, JSON.stringify(data));
  else await setDoc(doc(db(), "friends", id), data);
}
