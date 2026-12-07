// Réglages en ligne de Petit Savant. Laissez vide ce que vous n'utilisez pas.
window.PS_CONFIG = {
  // Fichier des nouveautés (contes, mots, devinettes, questions). Par défaut : content.json à côté de l'application.
  contentUrl: 'content.json',

  // Voix naturelle : adresse de votre petit serveur de voix. {text} et {lang} sont remplacés automatiquement.
  // Exemple : 'https://voix.mon-compte.workers.dev/?lang={lang}&text={text}'
  // Vide = voix du téléphone.
  voiceUrl: '',

  // Suivi des progrès : adresse de votre base Firebase Realtime Database, sans "/" final.
  // Exemple : 'https://mon-projet-default-rtdb.europe-west1.firebasedatabase.app'
  // Vide = pas de synchronisation.
  syncUrl: ''
};
