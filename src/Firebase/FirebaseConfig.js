// src/firebaseConfig.js
import { initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: "AIzaSyAdm1UMqcxjgMBNYUbuK4HB7rZzsImBT6c",
  authDomain: "my-recipe-app-a8073.firebaseapp.com",
  projectId: "my-recipe-app-a8073",
  appId: "1:388838919223:web:0a888868faad5c893983b2"
};

const firebaseApp = initializeApp(firebaseConfig);

export default firebaseApp;
