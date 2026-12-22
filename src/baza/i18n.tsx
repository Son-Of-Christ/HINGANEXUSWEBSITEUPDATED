// import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
// import { supabase } from '@/lib/supabase';

// export type BazaLang = 'en' | 'rw' | 'fr' | 'sw';

// export const LANGUAGES: { code: BazaLang; label: string; short: string }[] = [
//   { code: 'en', label: 'English', short: 'EN' },
//   { code: 'rw', label: 'Kinyarwanda', short: 'RW' },
//   { code: 'fr', label: 'Français', short: 'FR' },
//   { code: 'sw', label: 'Kiswahili', short: 'SW' },
// ];

// const en = {
//   brand: 'BazaAgronome',
//   tagline: 'Ask an Agronomist',
//   widgetSubtitle: 'Expert farming advice, in your language',
//   optFarmer: 'Farmer / User',
//   optFarmerDesc: 'Register or log in to chat with an agronomist',
//   optAgronomist: 'Agronomist',
//   optAgronomistDesc: 'Access your agronomist dashboard',
//   optAbout: 'About BazaAgronome',
//   optAboutDesc: 'Learn how the service works',
//   openDashboard: 'Open my dashboard',
//   language: 'Language',
//   login: 'Log in',
//   register: 'Create account',
//   logout: 'Log out',
//   email: 'Email address',
//   password: 'Password',
//   passwordHint: 'At least 8 characters',
//   fullName: 'Full name',
//   phone: 'Phone number',
//   location: 'Location (district / sector)',
//   preferredLanguage: 'Preferred language',
//   haveAccount: 'Already have an account?',
//   noAccount: "Don't have an account?",
//   loginTitle: 'Welcome back',
//   loginSubtitle: 'Log in to continue your consultations.',
//   registerTitle: 'Create your free account',
//   registerSubtitle: 'Get answers from verified agronomists by text, photo or voice note.',
//   agronomistLoginNote:
//     'Agronomists register themselves here and are approved by Hinga Nexus. Already approved? Log in with your email and password.',
//   notBazaAccount:
//     'This account is a Hinga Nexus staff account, not a BazaAgronome account. Please register a separate BazaAgronome account.',
//   accountInactive: 'This account has been deactivated. Please contact Hinga Nexus for help.',
//   invalidLogin: 'Incorrect email or password.',
//   emailTaken: 'An account with this email already exists. Please log in instead.',
//   confirmEmail: 'Account created. Please check your email to confirm it, then log in.',
//   genericError: 'Something went wrong. Please try again.',
//   dashboard: 'Dashboard',
//   findAgronomists: 'Find agronomists',
//   messages: 'Messages',
//   profile: 'My profile',
//   overview: 'Overview',
//   reviews: 'Reviews',
//   search: 'Search by name, crop or topic…',
//   specialization: 'Specialization',
//   allSpecializations: 'All specializations',
//   allLocations: 'All locations',
//   minExperience: 'Experience',
//   minRating: 'Rating',
//   any: 'Any',
//   yearsPlus: '{n}+ years',
//   starsPlus: '{n}+ stars',
//   yearsExp: '{n} years experience',
//   reviewsCount: '{n} reviews',
//   newAgronomist: 'New',
//   available: 'Available',
//   busy: 'Busy',
//   offline: 'Offline',
//   chat: 'Chat',
//   verified: 'Verified',
//   noAgronomists: 'No agronomists match your filters yet.',
//   inbox: 'Inbox',
//   noConversations: 'No conversations yet.',
//   noConversationsFarmer: 'Find an agronomist and press Chat to start your first consultation.',
//   selectConversation: 'Select a conversation to start chatting.',
//   typeMessage: 'Type a message…',
//   send: 'Send',
//   recordVoice: 'Record a voice note',
//   recording: 'Recording…',
//   sendVoice: 'Send voice note',
//   cancel: 'Cancel',
//   attachPhoto: 'Send a photo',
//   photo: 'Photo',
//   voiceNote: 'Voice note',
//   read: 'Read',
//   sent: 'Sent',
//   today: 'Today',
//   yesterday: 'Yesterday',
//   back: 'Back',
//   uploading: 'Sending…',
//   micDenied: 'Microphone access was denied. Please allow it in your browser settings.',
//   fileTooLarge: 'The file is too large (max 8 MB).',
//   sendFailed: 'Message could not be sent. Please try again.',
//   rateTitle: 'Rate your consultation',
//   rateIntro: 'How helpful was {name}? Your rating helps other farmers find great agronomists.',
//   writeReview: 'Write a short review (optional)',
//   submit: 'Submit rating',
//   skip: 'Skip',
//   rateLater: 'Rate later',
//   thanksRating: 'Thank you for your rating!',
//   rateAgronomist: 'Rate',
//   yourRating: 'Your rating',
//   saveChanges: 'Save changes',
//   saved: 'Saved',
//   changePhoto: 'Change photo',
//   bio: 'About me',
//   qualifications: 'Qualifications',
//   experienceYears: 'Years of experience',
//   availability: 'Availability',
//   jobTitle: 'Professional title',
//   languagesSpoken: 'Languages spoken (comma separated)',
//   consultations: 'Consultations',
//   uniqueUsers: 'Farmers helped',
//   unreadMessages: 'Unread messages',
//   avgRating: 'Average rating',
//   totalReviews: 'Reviews',
//   noReviews: 'No reviews yet.',
//   recentReviews: 'Recent reviews',
//   loading: 'Loading…',
//   backToSite: 'Back to Hinga Nexus',
//   heroTitle: 'Ask an Agronomist. Get expert farming advice today.',
//   heroText:
//     'BazaAgronome connects farmers in Rwanda and across Africa with verified agronomists. Send a question, a photo of your crop or a voice note, and get practical advice in Kinyarwanda, English, French or Kiswahili.',
//   startFree: 'Start for free',
//   iAmAgronomist: 'I am an agronomist',
//   howItWorks: 'How it works',
//   step1: 'Create a free account',
//   step1Text: 'Register in less than a minute with your name, email and preferred language.',
//   step2: 'Choose an agronomist',
//   step2Text: 'Search by specialization, location, experience and rating.',
//   step3: 'Chat, share photos & voice notes',
//   step3Text: 'Describe the problem, send photos of your crop or animals and receive advice in real time.',
//   step4: 'Rate your consultation',
//   step4Text: 'Your rating keeps quality high and helps other farmers choose.',
//   aboutTitle: 'About BazaAgronome',
//   aboutText:
//     'BazaAgronome ("Ask an Agronomist") is a digital agricultural advisory service by Hinga Nexus, an agricultural innovation company based in Musanze, Northern Province, Rwanda. Every agronomist on the platform is registered and verified by our team. Conversations are private between you and your agronomist, and chats are automatically deleted after 6 months.',
//   topAgronomists: 'Meet our agronomists',
//   topicsTitle: 'What you can ask about',
//   faqTitle: 'Frequently asked questions',
//   rateEligibleNote: 'You can rate an agronomist after they have replied to you.',
//   newMessage: 'New message',
//   privacyNote: 'Private conversation. Messages older than 6 months are deleted automatically.',
//   pendingVerification: 'Your agronomist profile is awaiting verification by Hinga Nexus. Farmers will see you once it is verified.',
//   loggedInAs: 'Logged in as {name}',
//   close: 'Close',
//   agroPendingApproval: 'Account created! Your agronomist profile is pending approval by Hinga Nexus. You will appear in the directory and receive farmer messages once approved — you can complete your profile in the meantime.',
//   agroApplyNote: 'Register as an agronomist. Your profile will be reviewed and approved by Hinga Nexus before appearing in the directory.',
//   approve: 'Approve',
// };

// export type BazaDict = typeof en;
// type Key = keyof BazaDict;

// const rw: BazaDict = {
//   brand: 'BazaAgronome',
//   tagline: 'Baza Umuhanga mu Buhinzi',
//   widgetSubtitle: "Inama z'inzobere mu buhinzi, mu rurimi rwawe",
//   optFarmer: 'Umuhinzi / Ukoresha',
//   optFarmerDesc: 'Iyandikishe cyangwa winjire uganire na agronome',
//   optAgronomist: 'Agronome',
//   optAgronomistDesc: "Injira ku rubuga rwawe rw'akazi",
//   optAbout: 'Ibyerekeye BazaAgronome',
//   optAboutDesc: 'Menya uko serivisi ikora',
//   openDashboard: 'Fungura urubuga rwanjye',
//   language: 'Ururimi',
//   login: 'Injira',
//   register: 'Fungura konti',
//   logout: 'Sohoka',
//   email: 'Imeri',
//   password: "Ijambo ry'ibanga",
//   passwordHint: 'Nibura inyuguti 8',
//   fullName: 'Amazina yombi',
//   phone: 'Nimero ya telefoni',
//   location: 'Aho uherereye (akarere / umurenge)',
//   preferredLanguage: 'Ururimi ukunda',
//   haveAccount: 'Usanzwe ufite konti?',
//   noAccount: 'Nta konti ufite?',
//   loginTitle: 'Murakaza neza',
//   loginSubtitle: 'Injira ukomeze ibiganiro byawe.',
//   registerTitle: 'Fungura konti yawe ku buntu',
//   registerSubtitle: "Bona ibisubizo by'abahanga bemejwe ukoresheje ubutumwa, ifoto cyangwa ijwi.",
//   agronomistLoginNote:
//     "Aba agronome biyandikisha hano bakemezwa na Hinga Nexus. Usanzwe wemejwe? Injira ukoresheje imeri n'ijambo ry'ibanga.",
//   notBazaAccount:
//     "Iyi ni konti y'abakozi ba Hinga Nexus, si konti ya BazaAgronome. Iyandikishe ukoresheje indi konti.",
//   accountInactive: 'Iyi konti yahagaritswe. Vugana na Hinga Nexus ngo bagufashe.',
//   invalidLogin: "Imeri cyangwa ijambo ry'ibanga sibyo.",
//   emailTaken: 'Iyi imeri isanzwe ifite konti. Injira aho kwiyandikisha.',
//   confirmEmail: 'Konti yafunguwe. Reba imeri yawe uyemeze, hanyuma winjire.',
//   genericError: 'Habaye ikibazo. Ongera ugerageze.',
//   dashboard: 'Urubuga rwanjye',
//   findAgronomists: 'Shaka aba agronome',
//   messages: 'Ubutumwa',
//   profile: 'Umwirondoro wanjye',
//   overview: 'Incamake',
//   reviews: 'Ibitekerezo',
//   search: "Shakisha ukoresheje izina, igihingwa cyangwa ingingo…",
//   specialization: 'Ubuhanga',
//   allSpecializations: 'Ubuhanga bwose',
//   allLocations: 'Ahantu hose',
//   minExperience: 'Uburambe',
//   minRating: 'Amanota',
//   any: 'Byose',
//   yearsPlus: 'Imyaka {n}+',
//   starsPlus: 'Inyenyeri {n}+',
//   yearsExp: "Imyaka {n} y'uburambe",
//   reviewsCount: 'Ibitekerezo {n}',
//   newAgronomist: 'Mushya',
//   available: 'Arahari',
//   busy: 'Ahuze',
//   offline: 'Ntahari',
//   chat: 'Ganira',
//   verified: 'Yemejwe',
//   noAgronomists: "Nta ba agronome bahuye n'ibyo washakishije.",
//   inbox: 'Ubutumwa bwakiriwe',
//   noConversations: 'Nta biganiro birahari.',
//   noConversationsFarmer: 'Shaka agronome hanyuma ukande "Ganira" utangire ikiganiro.',
//   selectConversation: 'Hitamo ikiganiro utangire kuganira.',
//   typeMessage: 'Andika ubutumwa…',
//   send: 'Ohereza',
//   recordVoice: 'Fata ijwi',
//   recording: 'Birafatwa…',
//   sendVoice: 'Ohereza ijwi',
//   cancel: 'Reka',
//   attachPhoto: 'Ohereza ifoto',
//   photo: 'Ifoto',
//   voiceNote: 'Ubutumwa bw\'ijwi',
//   read: 'Byasomwe',
//   sent: 'Byoherejwe',
//   today: 'Uyu munsi',
//   yesterday: 'Ejo hashize',
//   back: 'Subira inyuma',
//   uploading: 'Biroherezwa…',
//   micDenied: 'Ntiwemereye mikoro. Yemerere mu igenamiterere rya mushakisha.',
//   fileTooLarge: 'Dosiye ni nini cyane (ntarengwa 8 MB).',
//   sendFailed: 'Ubutumwa ntibwoherejwe. Ongera ugerageze.',
//   rateTitle: 'Tanga amanota ku nama wahawe',
//   rateIntro: '{name} yagufashije ate? Amanota yawe afasha abandi bahinzi guhitamo neza.',
//   writeReview: 'Andika igitekerezo gito (si itegeko)',
//   submit: 'Ohereza amanota',
//   skip: 'Simbuka',
//   rateLater: 'Nzabikora nyuma',
//   thanksRating: 'Murakoze gutanga amanota!',
//   rateAgronomist: 'Tanga amanota',
//   yourRating: 'Amanota yawe',
//   saveChanges: 'Bika impinduka',
//   saved: 'Byabitswe',
//   changePhoto: 'Hindura ifoto',
//   bio: 'Ibinyerekeyeho',
//   qualifications: 'Impamyabumenyi',
//   experienceYears: "Imyaka y'uburambe",
//   availability: 'Kuboneka',
//   jobTitle: 'Umwuga',
//   languagesSpoken: 'Indimi uvuga (zitandukanye n\'akitso)',
//   consultations: 'Ibiganiro',
//   uniqueUsers: 'Abahinzi wafashije',
//   unreadMessages: 'Ubutumwa butarasomwa',
//   avgRating: 'Amanota mpuzandengo',
//   totalReviews: 'Ibitekerezo',
//   noReviews: 'Nta bitekerezo birahari.',
//   recentReviews: 'Ibitekerezo biheruka',
//   loading: 'Biratunganywa…',
//   backToSite: 'Subira kuri Hinga Nexus',
//   heroTitle: "Baza umuhanga mu buhinzi. Bona inama z'inzobere uyu munsi.",
//   heroText:
//     "BazaAgronome ihuza abahinzi bo mu Rwanda no muri Afurika n'aba agronome bemejwe. Ohereza ikibazo, ifoto y'igihingwa cyangwa ijwi, ubone inama zifatika mu Kinyarwanda, Icyongereza, Igifaransa cyangwa Igiswahili.",
//   startFree: 'Tangira ku buntu',
//   iAmAgronomist: 'Ndi agronome',
//   howItWorks: 'Uko bikora',
//   step1: 'Fungura konti ku buntu',
//   step1Text: "Iyandikishe mu munota umwe ukoresheje izina, imeri n'ururimi ukunda.",
//   step2: 'Hitamo agronome',
//   step2Text: "Shakisha ukurikije ubuhanga, aho ari, uburambe n'amanota.",
//   step3: "Ganira, ohereza amafoto n'amajwi",
//   step3Text: "Sobanura ikibazo, ohereza amafoto y'ibihingwa cyangwa amatungo, uhabwe inama ako kanya.",
//   step4: 'Tanga amanota',
//   step4Text: 'Amanota yawe afasha gukomeza ireme no gufasha abandi guhitamo.',
//   aboutTitle: 'Ibyerekeye BazaAgronome',
//   aboutText:
//     "BazaAgronome (\"Baza Umuhanga mu Buhinzi\") ni serivisi y'inama mu buhinzi ikoresha ikoranabuhanga ya Hinga Nexus, ikigo cy'udushya mu buhinzi gikorera i Musanze, mu Ntara y'Amajyaruguru, mu Rwanda. Buri agronome ari ku rubuga yandikwa kandi akemezwa n'itsinda ryacu. Ibiganiro ni ibanga hagati yawe na agronome wawe, kandi bisibwa nyuma y'amezi 6.",
//   topAgronomists: 'Menya aba agronome bacu',
//   topicsTitle: 'Ibyo ushobora kubaza',
//   faqTitle: 'Ibibazo bikunze kubazwa',
//   rateEligibleNote: 'Ushobora gutanga amanota nyuma y\'uko agronome agusubije.',
//   newMessage: 'Ubutumwa bushya',
//   privacyNote: "Ikiganiro cy'ibanga. Ubutumwa burengeje amezi 6 busibwa ubwabwo.",
//   pendingVerification: "Umwirondoro wawe w'umuhanga mu buhinzi utegereje kwemezwa na Hinga Nexus. Abahinzi bazakubona nyuma yo kwemezwa.",
//   loggedInAs: 'Winjiye nka {name}',
//   close: 'Funga',
//   agroPendingApproval: 'Konti yafunguwe! Umwirondoro wawe utegereje kwemezwa na Hinga Nexus. Uzaboneka ku bahinzi n\'ubutumwa bwoherejwe nabo iyo wemejwe — ushobora kuzamura umwirondoro wawe mu gihe cyo gutegereza.',
//   agroApplyNote: 'Iyandikishe nka agronome. Umwirondoro wawe uzagenzurwa no kwemezwa na Hinga Nexus mbere y\'uko uboneka ku bahinzi.',
//   approve: 'Emeza',
// };

// const fr: BazaDict = {
//   brand: 'BazaAgronome',
//   tagline: 'Demandez à un agronome',
//   widgetSubtitle: "Conseils agricoles d'experts, dans votre langue",
//   optFarmer: 'Agriculteur / Utilisateur',
//   optFarmerDesc: 'Inscrivez-vous ou connectez-vous pour discuter avec un agronome',
//   optAgronomist: 'Agronome',
//   optAgronomistDesc: 'Accédez à votre tableau de bord agronome',
//   optAbout: 'À propos de BazaAgronome',
//   optAboutDesc: 'Découvrez le fonctionnement du service',
//   openDashboard: 'Ouvrir mon tableau de bord',
//   language: 'Langue',
//   login: 'Se connecter',
//   register: 'Créer un compte',
//   logout: 'Se déconnecter',
//   email: 'Adresse e-mail',
//   password: 'Mot de passe',
//   passwordHint: 'Au moins 8 caractères',
//   fullName: 'Nom complet',
//   phone: 'Numéro de téléphone',
//   location: 'Localisation (district / secteur)',
//   preferredLanguage: 'Langue préférée',
//   haveAccount: 'Vous avez déjà un compte ?',
//   noAccount: "Vous n'avez pas de compte ?",
//   loginTitle: 'Bon retour',
//   loginSubtitle: 'Connectez-vous pour poursuivre vos consultations.',
//   registerTitle: 'Créez votre compte gratuit',
//   registerSubtitle: "Obtenez les réponses d'agronomes vérifiés par texte, photo ou message vocal.",
//   agronomistLoginNote:
//     'Les agronomes s’inscrivent ici et sont approuvés par Hinga Nexus. Déjà approuvé ? Connectez-vous avec votre e-mail et mot de passe.',
//   notBazaAccount:
//     "Ce compte est un compte du personnel Hinga Nexus, pas un compte BazaAgronome. Veuillez créer un compte BazaAgronome distinct.",
//   accountInactive: 'Ce compte a été désactivé. Veuillez contacter Hinga Nexus.',
//   invalidLogin: 'E-mail ou mot de passe incorrect.',
//   emailTaken: 'Un compte existe déjà avec cet e-mail. Veuillez vous connecter.',
//   confirmEmail: 'Compte créé. Vérifiez votre e-mail pour le confirmer, puis connectez-vous.',
//   genericError: "Une erreur s'est produite. Veuillez réessayer.",
//   dashboard: 'Tableau de bord',
//   findAgronomists: 'Trouver un agronome',
//   messages: 'Messages',
//   profile: 'Mon profil',
//   overview: 'Aperçu',
//   reviews: 'Avis',
//   search: 'Rechercher par nom, culture ou sujet…',
//   specialization: 'Spécialisation',
//   allSpecializations: 'Toutes les spécialisations',
//   allLocations: 'Toutes les localisations',
//   minExperience: 'Expérience',
//   minRating: 'Note',
//   any: 'Toutes',
//   yearsPlus: '{n}+ ans',
//   starsPlus: '{n}+ étoiles',
//   yearsExp: "{n} ans d'expérience",
//   reviewsCount: '{n} avis',
//   newAgronomist: 'Nouveau',
//   available: 'Disponible',
//   busy: 'Occupé',
//   offline: 'Hors ligne',
//   chat: 'Discuter',
//   verified: 'Vérifié',
//   noAgronomists: 'Aucun agronome ne correspond à vos filtres.',
//   inbox: 'Boîte de réception',
//   noConversations: 'Aucune conversation pour le moment.',
//   noConversationsFarmer: 'Trouvez un agronome et appuyez sur Discuter pour commencer.',
//   selectConversation: 'Sélectionnez une conversation pour commencer.',
//   typeMessage: 'Écrivez un message…',
//   send: 'Envoyer',
//   recordVoice: 'Enregistrer un message vocal',
//   recording: 'Enregistrement…',
//   sendVoice: 'Envoyer le message vocal',
//   cancel: 'Annuler',
//   attachPhoto: 'Envoyer une photo',
//   photo: 'Photo',
//   voiceNote: 'Message vocal',
//   read: 'Lu',
//   sent: 'Envoyé',
//   today: "Aujourd'hui",
//   yesterday: 'Hier',
//   back: 'Retour',
//   uploading: 'Envoi…',
//   micDenied: "L'accès au microphone a été refusé. Autorisez-le dans les paramètres du navigateur.",
//   fileTooLarge: 'Le fichier est trop volumineux (8 Mo max).',
//   sendFailed: "Le message n'a pas pu être envoyé. Veuillez réessayer.",
//   rateTitle: 'Évaluez votre consultation',
//   rateIntro: '{name} vous a-t-il aidé ? Votre note aide les autres agriculteurs à choisir.',
//   writeReview: 'Écrivez un court avis (facultatif)',
//   submit: 'Envoyer la note',
//   skip: 'Ignorer',
//   rateLater: 'Plus tard',
//   thanksRating: 'Merci pour votre évaluation !',
//   rateAgronomist: 'Évaluer',
//   yourRating: 'Votre note',
//   saveChanges: 'Enregistrer',
//   saved: 'Enregistré',
//   changePhoto: 'Changer la photo',
//   bio: 'À propos de moi',
//   qualifications: 'Qualifications',
//   experienceYears: "Années d'expérience",
//   availability: 'Disponibilité',
//   jobTitle: 'Titre professionnel',
//   languagesSpoken: 'Langues parlées (séparées par des virgules)',
//   consultations: 'Consultations',
//   uniqueUsers: 'Agriculteurs aidés',
//   unreadMessages: 'Messages non lus',
//   avgRating: 'Note moyenne',
//   totalReviews: 'Avis',
//   noReviews: "Pas encore d'avis.",
//   recentReviews: 'Avis récents',
//   loading: 'Chargement…',
//   backToSite: 'Retour à Hinga Nexus',
//   heroTitle: "Demandez à un agronome. Obtenez des conseils d'experts dès aujourd'hui.",
//   heroText:
//     "BazaAgronome met en relation les agriculteurs du Rwanda et d'Afrique avec des agronomes vérifiés. Envoyez une question, une photo de votre culture ou un message vocal et recevez des conseils pratiques en kinyarwanda, anglais, français ou kiswahili.",
//   startFree: 'Commencer gratuitement',
//   iAmAgronomist: 'Je suis agronome',
//   howItWorks: 'Comment ça marche',
//   step1: 'Créez un compte gratuit',
//   step1Text: 'Inscrivez-vous en moins d’une minute avec votre nom, e-mail et langue préférée.',
//   step2: 'Choisissez un agronome',
//   step2Text: 'Recherchez par spécialisation, localisation, expérience et note.',
//   step3: 'Discutez, partagez photos et messages vocaux',
//   step3Text: 'Décrivez le problème, envoyez des photos de vos cultures ou animaux et recevez des conseils en temps réel.',
//   step4: 'Évaluez la consultation',
//   step4Text: 'Votre note maintient la qualité et aide les autres à choisir.',
//   aboutTitle: 'À propos de BazaAgronome',
//   aboutText:
//     "BazaAgronome (« Demandez à un agronome ») est un service de conseil agricole numérique de Hinga Nexus, entreprise d'innovation agricole basée à Musanze, Province du Nord, Rwanda. Chaque agronome est enregistré et vérifié par notre équipe. Les conversations sont privées et automatiquement supprimées après 6 mois.",
//   topAgronomists: 'Nos agronomes',
//   topicsTitle: 'Sujets de consultation',
//   faqTitle: 'Questions fréquentes',
//   rateEligibleNote: "Vous pouvez évaluer un agronome après qu'il vous a répondu.",
//   newMessage: 'Nouveau message',
//   privacyNote: 'Conversation privée. Les messages de plus de 6 mois sont supprimés automatiquement.',
//   pendingVerification: 'Votre profil d’agronome est en attente de vérification par Hinga Nexus. Les agriculteurs vous verront une fois vérifié.',
//   loggedInAs: 'Connecté en tant que {name}',
//   close: 'Fermer',
//   agroPendingApproval: 'Compte créé ! Votre profil d’agronome attend l’approbation de Hinga Nexus. Vous serez visible dans l’annuaire et recevrez les messages des agriculteurs une fois approuvé — vous pouvez compléter votre profil en attendant.',
//   agroApplyNote: 'Inscrivez-vous comme agronome. Votre profil sera examiné et approuvé par Hinga Nexus avant d’apparaître dans l’annuaire.',
//   approve: 'Approuver',
// };

// const sw: BazaDict = {
//   brand: 'BazaAgronome',
//   tagline: 'Muulize Mtaalamu wa Kilimo',
//   widgetSubtitle: 'Ushauri wa kitaalamu wa kilimo, kwa lugha yako',
//   optFarmer: 'Mkulima / Mtumiaji',
//   optFarmerDesc: 'Jisajili au ingia ili kuzungumza na mtaalamu wa kilimo',
//   optAgronomist: 'Mtaalamu wa kilimo',
//   optAgronomistDesc: 'Fikia dashibodi yako ya mtaalamu',
//   optAbout: 'Kuhusu BazaAgronome',
//   optAboutDesc: 'Jifunze jinsi huduma inavyofanya kazi',
//   openDashboard: 'Fungua dashibodi yangu',
//   language: 'Lugha',
//   login: 'Ingia',
//   register: 'Fungua akaunti',
//   logout: 'Toka',
//   email: 'Barua pepe',
//   password: 'Nenosiri',
//   passwordHint: 'Angalau herufi 8',
//   fullName: 'Jina kamili',
//   phone: 'Namba ya simu',
//   location: 'Mahali (wilaya / tarafa)',
//   preferredLanguage: 'Lugha unayopendelea',
//   haveAccount: 'Tayari una akaunti?',
//   noAccount: 'Huna akaunti?',
//   loginTitle: 'Karibu tena',
//   loginSubtitle: 'Ingia ili kuendelea na mashauriano yako.',
//   registerTitle: 'Fungua akaunti yako bure',
//   registerSubtitle: 'Pata majibu kutoka kwa wataalamu waliothibitishwa kwa maandishi, picha au sauti.',
//   agronomistLoginNote:
//     'Wataalamu wanajisajili hapa na kuidhinishwa na Hinga Nexus. Tayari umethibitishwa? Ingia kwa barua pepe na nenosiri.',
//   notBazaAccount:
//     'Hii ni akaunti ya wafanyakazi wa Hinga Nexus, si akaunti ya BazaAgronome. Tafadhali jisajili akaunti tofauti.',
//   accountInactive: 'Akaunti hii imesimamishwa. Tafadhali wasiliana na Hinga Nexus.',
//   invalidLogin: 'Barua pepe au nenosiri si sahihi.',
//   emailTaken: 'Akaunti yenye barua pepe hii tayari ipo. Tafadhali ingia.',
//   confirmEmail: 'Akaunti imefunguliwa. Thibitisha barua pepe yako kisha uingie.',
//   genericError: 'Hitilafu imetokea. Tafadhali jaribu tena.',
//   dashboard: 'Dashibodi',
//   findAgronomists: 'Tafuta wataalamu',
//   messages: 'Ujumbe',
//   profile: 'Wasifu wangu',
//   overview: 'Muhtasari',
//   reviews: 'Maoni',
//   search: 'Tafuta kwa jina, zao au mada…',
//   specialization: 'Utaalamu',
//   allSpecializations: 'Utaalamu wote',
//   allLocations: 'Maeneo yote',
//   minExperience: 'Uzoefu',
//   minRating: 'Ukadiriaji',
//   any: 'Yoyote',
//   yearsPlus: 'Miaka {n}+',
//   starsPlus: 'Nyota {n}+',
//   yearsExp: 'Uzoefu wa miaka {n}',
//   reviewsCount: 'Maoni {n}',
//   newAgronomist: 'Mpya',
//   available: 'Yupo',
//   busy: 'Ana shughuli',
//   offline: 'Hayupo',
//   chat: 'Ongea',
//   verified: 'Amethibitishwa',
//   noAgronomists: 'Hakuna mtaalamu anayelingana na vichujio vyako.',
//   inbox: 'Kikasha',
//   noConversations: 'Bado hakuna mazungumzo.',
//   noConversationsFarmer: 'Tafuta mtaalamu kisha bonyeza Ongea kuanza mashauriano.',
//   selectConversation: 'Chagua mazungumzo ili kuanza.',
//   typeMessage: 'Andika ujumbe…',
//   send: 'Tuma',
//   recordVoice: 'Rekodi ujumbe wa sauti',
//   recording: 'Inarekodi…',
//   sendVoice: 'Tuma ujumbe wa sauti',
//   cancel: 'Ghairi',
//   attachPhoto: 'Tuma picha',
//   photo: 'Picha',
//   voiceNote: 'Ujumbe wa sauti',
//   read: 'Imesomwa',
//   sent: 'Imetumwa',
//   today: 'Leo',
//   yesterday: 'Jana',
//   back: 'Rudi',
//   uploading: 'Inatuma…',
//   micDenied: 'Ruhusa ya kipaza sauti imekataliwa. Iruhusu kwenye mipangilio ya kivinjari.',
//   fileTooLarge: 'Faili ni kubwa mno (kiwango cha juu 8 MB).',
//   sendFailed: 'Ujumbe haukutumwa. Tafadhali jaribu tena.',
//   rateTitle: 'Kadiria mashauriano yako',
//   rateIntro: '{name} amekusaidia kiasi gani? Ukadiriaji wako huwasaidia wakulima wengine kuchagua.',
//   writeReview: 'Andika maoni mafupi (si lazima)',
//   submit: 'Tuma ukadiriaji',
//   skip: 'Ruka',
//   rateLater: 'Baadaye',
//   thanksRating: 'Asante kwa ukadiriaji wako!',
//   rateAgronomist: 'Kadiria',
//   yourRating: 'Ukadiriaji wako',
//   saveChanges: 'Hifadhi mabadiliko',
//   saved: 'Imehifadhiwa',
//   changePhoto: 'Badilisha picha',
//   bio: 'Kunihusu',
//   qualifications: 'Sifa za kitaaluma',
//   experienceYears: 'Miaka ya uzoefu',
//   availability: 'Upatikanaji',
//   jobTitle: 'Cheo cha kitaaluma',
//   languagesSpoken: 'Lugha unazozungumza (tenganisha kwa koma)',
//   consultations: 'Mashauriano',
//   uniqueUsers: 'Wakulima uliowasaidia',
//   unreadMessages: 'Ujumbe ambao haujasomwa',
//   avgRating: 'Wastani wa ukadiriaji',
//   totalReviews: 'Maoni',
//   noReviews: 'Bado hakuna maoni.',
//   recentReviews: 'Maoni ya hivi karibuni',
//   loading: 'Inapakia…',
//   backToSite: 'Rudi Hinga Nexus',
//   heroTitle: 'Muulize mtaalamu wa kilimo. Pata ushauri wa kitaalamu leo.',
//   heroText:
//     'BazaAgronome inawaunganisha wakulima wa Rwanda na Afrika na wataalamu wa kilimo waliothibitishwa. Tuma swali, picha ya zao lako au ujumbe wa sauti, upate ushauri wa vitendo kwa Kinyarwanda, Kiingereza, Kifaransa au Kiswahili.',
//   startFree: 'Anza bure',
//   iAmAgronomist: 'Mimi ni mtaalamu wa kilimo',
//   howItWorks: 'Jinsi inavyofanya kazi',
//   step1: 'Fungua akaunti bure',
//   step1Text: 'Jisajili chini ya dakika moja kwa jina, barua pepe na lugha unayopendelea.',
//   step2: 'Chagua mtaalamu',
//   step2Text: 'Tafuta kwa utaalamu, mahali, uzoefu na ukadiriaji.',
//   step3: 'Ongea, tuma picha na sauti',
//   step3Text: 'Eleza tatizo, tuma picha za mazao au mifugo na upate ushauri papo hapo.',
//   step4: 'Kadiria mashauriano',
//   step4Text: 'Ukadiriaji wako hudumisha ubora na huwasaidia wengine kuchagua.',
//   aboutTitle: 'Kuhusu BazaAgronome',
//   aboutText:
//     'BazaAgronome ("Muulize Mtaalamu wa Kilimo") ni huduma ya kidijitali ya ushauri wa kilimo ya Hinga Nexus, kampuni ya ubunifu wa kilimo iliyoko Musanze, Jimbo la Kaskazini, Rwanda. Kila mtaalamu husajiliwa na kuthibitishwa na timu yetu. Mazungumzo ni ya siri na hufutwa kiotomatiki baada ya miezi 6.',
//   topAgronomists: 'Kutana na wataalamu wetu',
//   topicsTitle: 'Unachoweza kuuliza',
//   faqTitle: 'Maswali yanayoulizwa mara kwa mara',
//   rateEligibleNote: 'Unaweza kumkadiria mtaalamu baada ya kukujibu.',
//   newMessage: 'Ujumbe mpya',
//   privacyNote: 'Mazungumzo ya siri. Ujumbe wa zaidi ya miezi 6 hufutwa kiotomatiki.',
//   pendingVerification: 'Wasifu wako wa mtaalamu wa kilimo unasubiri kuthibitishwa na Hinga Nexus. Wakulima watakuona baada ya kuthibitishwa.',
//   loggedInAs: 'Umeingia kama {name}',
//   close: 'Funga',
//   agroPendingApproval: 'Akaunti imefunguliwa! Wasifu wako wa mtaalamu unasubiri kuidhinishwa na Hinga Nexus. Utaonekana kwenye orodha na kupokea ujumbe wa wakulima ukidhinishwa — unaweza kukamilisha wasifu wako katikati huo.',
//   agroApplyNote: 'Jisajili kama mtaalamu wa kilimo. Wasifu wako utakaguliwa na kuidhinishwa na Hinga Nexus kabla ya kuonekana kwenye orodha.',
//   approve: 'Idhinisha',
// };

// const DICTS: Record<BazaLang, BazaDict> = { en, rw, fr, sw };
// const STORAGE_KEY = 'baza_lang';

// function initialLang(): BazaLang {
//   const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
//   if (saved === 'en' || saved === 'rw' || saved === 'fr' || saved === 'sw') return saved;
//   const nav = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : 'en';
//   return nav === 'fr' || nav === 'sw' || nav === 'rw' ? nav : 'en';
// }

// interface LangContextValue {
//   lang: BazaLang;
//   setLang: (l: BazaLang) => void;
//   t: (key: Key, vars?: Record<string, string | number>) => string;
// }

// const LangContext = createContext<LangContextValue | null>(null);

// export function BazaLangProvider({ children }: { children: ReactNode }) {
//   const [lang, setLangState] = useState<BazaLang>(initialLang);
//   const [brandOverride, setBrandOverride] = useState<string | null>(null);

//   // The brand name is owner-editable in admin settings; pick it up when it
//   // changes so every screen shows the saved name without a code change.
//   useEffect(() => {
//     let cancelled = false;
//     supabase
//       .from('baza_settings')
//       .select('brand_name')
//       .eq('id', 1)
//       .maybeSingle()
//       .then(({ data }) => {
//         if (!cancelled) setBrandOverride((data as { brand_name: string | null } | null)?.brand_name?.trim() || null);
//       });
//     return () => {
//       cancelled = true;
//     };
//   }, []);

//   const setLang = useCallback((l: BazaLang) => {
//     localStorage.setItem(STORAGE_KEY, l);
//     setLangState(l);
//   }, []);

//   const t = useCallback(
//     (key: Key, vars?: Record<string, string | number>) => {
//       let s = DICTS[lang][key] ?? en[key];
//       if (key === 'brand' && brandOverride) s = brandOverride;
//       if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
//       return s;
//     },
//     [lang, brandOverride]
//   );

//   const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
//   return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
// }

// export function useBazaT(): LangContextValue {
//   const ctx = useContext(LangContext);
//   if (!ctx) throw new Error('useBazaT must be used within BazaLangProvider');
//   return ctx;
// }
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { supabase } from '@/lib/supabase';

export type BazaLang = 'en' | 'rw' | 'fr' | 'sw';

export const LANGUAGES: {
  code: BazaLang;
  label: string;
  short: string;
}[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'rw', label: 'Kinyarwanda', short: 'RW' },
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'sw', label: 'Kiswahili', short: 'SW' },
];

const en = {
  brand: 'BazaAgronome',
  tagline: 'Ask an Agronomist',
  widgetSubtitle: 'Expert farming advice, in your language',
  optFarmer: 'Farmer / User',
  optFarmerDesc: 'Register or log in to chat with an agronomist',
  optAgronomist: 'Agronomist',
  optAgronomistDesc: 'Access your agronomist dashboard',
  optAbout: 'About BazaAgronome',
  optAboutDesc: 'Learn how the service works',
  openDashboard: 'Open my dashboard',
  language: 'Language',
  login: 'Log in',
  register: 'Create account',
  logout: 'Log out',
  email: 'Email address',
  password: 'Password',
  passwordHint: 'At least 8 characters',
  fullName: 'Full name',
  phone: 'Phone number',
  location: 'Location (district / sector)',
  preferredLanguage: 'Preferred language',
  haveAccount: 'Already have an account?',
  noAccount: "Don't have an account?",
  loginTitle: 'Welcome back',
  loginSubtitle: 'Log in to continue your consultations.',
  registerTitle: 'Create your free account',
  registerSubtitle:
    'Get answers from verified agronomists by text, photo or voice note.',

  agronomistRegisterTitle: 'Apply to Join the Agronomist Panel',
  agronomistRegisterSubtitle:
    'Join our professional agronomist network. The membership fee is 10000 FRW.',

  agronomistPaymentInstructions:
    'Your agronomist application has been submitted. To join the Agronomist Panel, pay the membership fee of 10000 FRW to 0786802046, registered in the name of Thierry Niyogisubizo. Hinga Nexus will verify your payment and review your application before approving your panel access.',

  agronomistEmailConfirmPaymentInstructions:
    'Your account has been created, but you must first confirm your email. Then log in using the same email and password to complete your agronomist application. Membership fee: 10000 FRW. Payment number: 0786802046. Recipient: Thierry Niyogisubizo. Hinga Nexus will verify your payment and review your application before approving your panel access.',

  agronomistLoginNote:
    'Agronomists register themselves here and are approved by Hinga Nexus. Already approved? Log in with your email and password.',
  notBazaAccount:
    'This account is a Hinga Nexus staff account, not a BazaAgronome account. Please register a separate BazaAgronome account.',
  accountInactive:
    'This account has been deactivated. Please contact Hinga Nexus for help.',
  invalidLogin: 'Incorrect email or password.',
  emailTaken:
    'An account with this email already exists. Please log in instead.',
  confirmEmail:
    'Account created. Please check your email to confirm it, then log in.',
  genericError: 'Something went wrong. Please try again.',
  dashboard: 'Dashboard',
  findAgronomists: 'Find agronomists',
  messages: 'Messages',
  profile: 'My profile',
  overview: 'Overview',
  reviews: 'Reviews',
  search: 'Search by name, crop or topic…',
  specialization: 'Specialization',
  allSpecializations: 'All specializations',
  allLocations: 'All locations',
  minExperience: 'Experience',
  minRating: 'Rating',
  any: 'Any',
  yearsPlus: '{n}+ years',
  starsPlus: '{n}+ stars',
  yearsExp: '{n} years experience',
  reviewsCount: '{n} reviews',
  newAgronomist: 'New',
  available: 'Available',
  busy: 'Busy',
  offline: 'Offline',
  chat: 'Chat',
  verified: 'Verified',
  noAgronomists: 'No agronomists match your filters yet.',
  inbox: 'Inbox',
  noConversations: 'No conversations yet.',
  noConversationsFarmer:
    'Find an agronomist and press Chat to start your first consultation.',
  selectConversation: 'Select a conversation to start chatting.',
  typeMessage: 'Type a message…',
  send: 'Send',
  recordVoice: 'Record a voice note',
  recording: 'Recording…',
  sendVoice: 'Send voice note',
  cancel: 'Cancel',
  attachPhoto: 'Send a photo',
  photo: 'Photo',
  voiceNote: 'Voice note',
  read: 'Read',
  sent: 'Sent',
  today: 'Today',
  yesterday: 'Yesterday',
  back: 'Back',
  uploading: 'Sending…',
  micDenied:
    'Microphone access was denied. Please allow it in your browser settings.',
  fileTooLarge: 'The file is too large (max 8 MB).',
  sendFailed: 'Message could not be sent. Please try again.',
  rateTitle: 'Rate your consultation',
  rateIntro:
    'How helpful was {name}? Your rating helps other farmers find great agronomists.',
  writeReview: 'Write a short review (optional)',
  submit: 'Submit rating',
  skip: 'Skip',
  rateLater: 'Rate later',
  thanksRating: 'Thank you for your rating!',
  rateAgronomist: 'Rate',
  yourRating: 'Your rating',
  saveChanges: 'Save changes',
  saved: 'Saved',
  changePhoto: 'Change photo',
  bio: 'About me',
  qualifications: 'Qualifications',
  experienceYears: 'Years of experience',
  availability: 'Availability',
  jobTitle: 'Professional title',
  languagesSpoken: 'Languages spoken (comma separated)',
  consultations: 'Consultations',
  uniqueUsers: 'Farmers helped',
  unreadMessages: 'Unread messages',
  avgRating: 'Average rating',
  totalReviews: 'Reviews',
  noReviews: 'No reviews yet.',
  recentReviews: 'Recent reviews',
  loading: 'Loading…',
  backToSite: 'Back to Hinga Nexus',
  heroTitle: 'Ask an Agronomist. Get expert farming advice today.',
  heroText:
    'BazaAgronome connects farmers in Rwanda and across Africa with verified agronomists. Send a question, a photo of your crop or a voice note, and get practical advice in Kinyarwanda, English, French or Kiswahili.',
  startFree: 'Start for free',
  iAmAgronomist: 'I am an agronomist',
  howItWorks: 'How it works',
  step1: 'Create a free account',
  step1Text:
    'Register in less than a minute with your name, email and preferred language.',
  step2: 'Choose an agronomist',
  step2Text:
    'Search by specialization, location, experience and rating.',
  step3: 'Chat, share photos & voice notes',
  step3Text:
    'Describe the problem, send photos of your crop or animals and receive advice in real time.',
  step4: 'Rate your consultation',
  step4Text:
    'Your rating keeps quality high and helps other farmers choose.',
  aboutTitle: 'About BazaAgronome',
  aboutText:
    'BazaAgronome ("Ask an Agronomist") is a digital agricultural advisory service by Hinga Nexus, an agricultural innovation company based in Musanze, Northern Province, Rwanda. Every agronomist on the platform is registered and verified by our team. Conversations are private between you and your agronomist, and chats are automatically deleted after 6 months.',
  topAgronomists: 'Meet our agronomists',
  topicsTitle: 'What you can ask about',
  faqTitle: 'Frequently asked questions',
  rateEligibleNote:
    'You can rate an agronomist after they have replied to you.',
  newMessage: 'New message',
  privacyNote:
    'Private conversation. Messages older than 6 months are deleted automatically.',
  pendingVerification:
    'Your agronomist profile is awaiting verification by Hinga Nexus. Farmers will see you once it is verified.',
  loggedInAs: 'Logged in as {name}',
  close: 'Close',
  agroPendingApproval:
    'Account created! Your agronomist profile is pending approval by Hinga Nexus. You will appear in the directory and receive farmer messages once approved — you can complete your profile in the meantime.',
  agroApplyNote:
    'Register as an agronomist. Your profile will be reviewed and approved by Hinga Nexus before appearing in the directory.',
  approve: 'Approve',
};

export type BazaDict = typeof en;
type Key = keyof BazaDict;

const rw: BazaDict = {
  brand: 'BazaAgronome',
  tagline: 'Baza Umuhanga mu Buhinzi',
  widgetSubtitle: "Inama z'inzobere mu buhinzi, mu rurimi rwawe",
  optFarmer: 'Umuhinzi / Ukoresha',
  optFarmerDesc: 'Iyandikishe cyangwa winjire uganire na agronome',
  optAgronomist: 'Agronome',
  optAgronomistDesc: "Injira ku rubuga rwawe rw'akazi",
  optAbout: 'Ibyerekeye BazaAgronome',
  optAboutDesc: 'Menya uko serivisi ikora',
  openDashboard: 'Fungura urubuga rwanjye',
  language: 'Ururimi',
  login: 'Injira',
  register: 'Fungura konti',
  logout: 'Sohoka',
  email: 'Imeri',
  password: "Ijambo ry'ibanga",
  passwordHint: 'Nibura inyuguti 8',
  fullName: 'Amazina yombi',
  phone: 'Nimero ya telefoni',
  location: 'Aho uherereye (akarere / umurenge)',
  preferredLanguage: 'Ururimi ukunda',
  haveAccount: 'Usanzwe ufite konti?',
  noAccount: 'Nta konti ufite?',
  loginTitle: 'Murakaza neza',
  loginSubtitle: 'Injira ukomeze ibiganiro byawe.',
  registerTitle: 'Fungura konti yawe ku buntu',
  registerSubtitle:
    "Bona ibisubizo by'abahanga bemejwe ukoresheje ubutumwa, ifoto cyangwa ijwi.",

  agronomistRegisterTitle:
    "Saba kwinjira mu itsinda ry'abahanga mu buhinzi",
  agronomistRegisterSubtitle:
    "Injira mu ihuriro ry'abahanga mu buhinzi. Amafaranga yo kwinjira ni 10000 FRW.",

  agronomistPaymentInstructions:
    "Ubusabe bwawe bwo kwinjira muri Agronomist Panel bwoherejwe. Kugira ngo winjire muri iri tsinda, ohereza amafaranga y'ubunyamuryango angana na 10000 FRW kuri 0786802046, yanditse kuri Thierry Niyogisubizo. Hinga Nexus izagenzura ubwishyu n'ubusabe bwawe mbere yo kwemeza ko winjira muri panel.",

  agronomistEmailConfirmPaymentInstructions:
    "Konti yawe yafunguwe, ariko ugomba kubanza kwemeza imeri yawe. Hanyuma winjire ukoresheje imeri n'ijambo ry'ibanga wakoresheje kugira ngo urangize ubusabe bwo kwinjira mu itsinda ry'abahanga mu buhinzi. Amafaranga yo kwinjira ni 10000 FRW. Nimero yo kwishyuriraho: 0786802046. Uwishyurwa ni Thierry Niyogisubizo. Hinga Nexus izagenzura ubwishyu n'ubusabe bwawe mbere yo kwemeza ko winjira muri panel.",

  agronomistLoginNote:
    "Aba agronome biyandikisha hano bakemezwa na Hinga Nexus. Usanzwe wemejwe? Injira ukoresheje imeri n'ijambo ry'ibanga.",
  notBazaAccount:
    "Iyi ni konti y'abakozi ba Hinga Nexus, si konti ya BazaAgronome. Iyandikishe ukoresheje indi konti.",
  accountInactive:
    'Iyi konti yahagaritswe. Vugana na Hinga Nexus ngo bagufashe.',
  invalidLogin: "Imeri cyangwa ijambo ry'ibanga sibyo.",
  emailTaken:
    'Iyi imeri isanzwe ifite konti. Injira aho kwiyandikisha.',
  confirmEmail:
    'Konti yafunguwe. Reba imeri yawe uyemeze, hanyuma winjire.',
  genericError: 'Habaye ikibazo. Ongera ugerageze.',
  dashboard: 'Urubuga rwanjye',
  findAgronomists: 'Shaka aba agronome',
  messages: 'Ubutumwa',
  profile: 'Umwirondoro wanjye',
  overview: 'Incamake',
  reviews: 'Ibitekerezo',
  search: 'Shakisha ukoresheje izina, igihingwa cyangwa ingingo…',
  specialization: 'Ubuhanga',
  allSpecializations: 'Ubuhanga bwose',
  allLocations: 'Ahantu hose',
  minExperience: 'Uburambe',
  minRating: 'Amanota',
  any: 'Byose',
  yearsPlus: 'Imyaka {n}+',
  starsPlus: 'Inyenyeri {n}+',
  yearsExp: "Imyaka {n} y'uburambe",
  reviewsCount: 'Ibitekerezo {n}',
  newAgronomist: 'Mushya',
  available: 'Arahari',
  busy: 'Ahuze',
  offline: 'Ntahari',
  chat: 'Ganira',
  verified: 'Yemejwe',
  noAgronomists: "Nta ba agronome bahuye n'ibyo washakishije.",
  inbox: 'Ubutumwa bwakiriwe',
  noConversations: 'Nta biganiro birahari.',
  noConversationsFarmer:
    'Shaka agronome hanyuma ukande "Ganira" utangire ikiganiro.',
  selectConversation: 'Hitamo ikiganiro utangire kuganira.',
  typeMessage: 'Andika ubutumwa…',
  send: 'Ohereza',
  recordVoice: 'Fata ijwi',
  recording: 'Birafatwa…',
  sendVoice: 'Ohereza ijwi',
  cancel: 'Reka',
  attachPhoto: 'Ohereza ifoto',
  photo: 'Ifoto',
  voiceNote: "Ubutumwa bw'ijwi",
  read: 'Byasomwe',
  sent: 'Byoherejwe',
  today: 'Uyu munsi',
  yesterday: 'Ejo hashize',
  back: 'Subira inyuma',
  uploading: 'Biroherezwa…',
  micDenied:
    'Ntiwemereye mikoro. Yemerere mu igenamiterere rya mushakisha.',
  fileTooLarge: 'Dosiye ni nini cyane (ntarengwa 8 MB).',
  sendFailed: 'Ubutumwa ntibwoherejwe. Ongera ugerageze.',
  rateTitle: 'Tanga amanota ku nama wahawe',
  rateIntro:
    '{name} yagufashije ate? Amanota yawe afasha abandi bahinzi guhitamo neza.',
  writeReview: 'Andika igitekerezo gito (si itegeko)',
  submit: 'Ohereza amanota',
  skip: 'Simbuka',
  rateLater: 'Nzabikora nyuma',
  thanksRating: 'Murakoze gutanga amanota!',
  rateAgronomist: 'Tanga amanota',
  yourRating: 'Amanota yawe',
  saveChanges: 'Bika impinduka',
  saved: 'Byabitswe',
  changePhoto: 'Hindura ifoto',
  bio: 'Ibinyerekeyeho',
  qualifications: 'Impamyabumenyi',
  experienceYears: "Imyaka y'uburambe",
  availability: 'Kuboneka',
  jobTitle: 'Umwuga',
  languagesSpoken: "Indimi uvuga (zitandukanye n'akitso)",
  consultations: 'Ibiganiro',
  uniqueUsers: 'Abahinzi wafashije',
  unreadMessages: 'Ubutumwa butarasomwa',
  avgRating: 'Amanota mpuzandengo',
  totalReviews: 'Ibitekerezo',
  noReviews: 'Nta bitekerezo birahari.',
  recentReviews: 'Ibitekerezo biheruka',
  loading: 'Biratunganywa…',
  backToSite: 'Subira kuri Hinga Nexus',
  heroTitle:
    "Baza umuhanga mu buhinzi. Bona inama z'inzobere uyu munsi.",
  heroText:
    "BazaAgronome ihuza abahinzi bo mu Rwanda no muri Afurika n'aba agronome bemejwe. Ohereza ikibazo, ifoto y'igihingwa cyangwa ijwi, ubone inama zifatika mu Kinyarwanda, Icyongereza, Igifaransa cyangwa Igiswahili.",
  startFree: 'Tangira ku buntu',
  iAmAgronomist: 'Ndi agronome',
  howItWorks: 'Uko bikora',
  step1: 'Fungura konti ku buntu',
  step1Text:
    "Iyandikishe mu munota umwe ukoresheje izina, imeri n'ururimi ukunda.",
  step2: 'Hitamo agronome',
  step2Text:
    "Shakisha ukurikije ubuhanga, aho ari, uburambe n'amanota.",
  step3: "Ganira, ohereza amafoto n'amajwi",
  step3Text:
    "Sobanura ikibazo, ohereza amafoto y'ibihingwa cyangwa amatungo, uhabwe inama ako kanya.",
  step4: 'Tanga amanota',
  step4Text:
    'Amanota yawe afasha gukomeza ireme no gufasha abandi guhitamo.',
  aboutTitle: 'Ibyerekeye BazaAgronome',
  aboutText:
    'BazaAgronome ("Baza Umuhanga mu Buhinzi") ni serivisi yinama mu buhinzi ikoresha ikoranabuhanga ya Hinga Nexus, ikigo cyudushya mu buhinzi gikorera i Musanze, mu Ntara yAmajyaruguru, mu Rwanda. Buri agronome ari ku rubuga yandikwa kandi akemezwa nitsinda ryacu. Ibiganiro ni ibanga hagati yawe na agronome wawe, kandi bisibwa nyuma yamezi 6.',
  topAgronomists: 'Menya aba agronome bacu',
  topicsTitle: 'Ibyo ushobora kubaza',
  faqTitle: 'Ibibazo bikunze kubazwa',
  rateEligibleNote:
    "Ushobora gutanga amanota nyuma y'uko agronome agusubije.",
  newMessage: 'Ubutumwa bushya',
  privacyNote:
    "Ikiganiro cy'ibanga. Ubutumwa burengeje amezi 6 busibwa ubwabyo.",
  pendingVerification:
    "Umwirondoro wawe w'umuhanga mu buhinzi utegereje kwemezwa na Hinga Nexus. Abahinzi bazakubona nyuma yo kwemezwa.",
  loggedInAs: 'Winjiye nka {name}',
  close: 'Funga',
  agroPendingApproval:
    "Konti yafunguwe! Umwirondoro wawe utegereje kwemezwa na Hinga Nexus. Uzaboneka ku bahinzi n'ubutumwa bwoherejwe nabo iyo wemejwe — ushobora kuzamura umwirondoro wawe mu gihe cyo gutegereza.",
  agroApplyNote:
    "Iyandikishe nka agronome. Umwirondoro wawe uzagenzurwa no kwemezwa na Hinga Nexus mbere y'uko uboneka ku bahinzi.",
  approve: 'Emeza',
};

const fr: BazaDict = {
  brand: 'BazaAgronome',
  tagline: 'Demandez à un agronome',
  widgetSubtitle: "Conseils agricoles d'experts, dans votre langue",
  optFarmer: 'Agriculteur / Utilisateur',
  optFarmerDesc:
    'Inscrivez-vous ou connectez-vous pour discuter avec un agronome',
  optAgronomist: 'Agronome',
  optAgronomistDesc: 'Accédez à votre tableau de bord agronome',
  optAbout: 'À propos de BazaAgronome',
  optAboutDesc: 'Découvrez le fonctionnement du service',
  openDashboard: 'Ouvrir mon tableau de bord',
  language: 'Langue',
  login: 'Se connecter',
  register: 'Créer un compte',
  logout: 'Se déconnecter',
  email: 'Adresse e-mail',
  password: 'Mot de passe',
  passwordHint: 'Au moins 8 caractères',
  fullName: 'Nom complet',
  phone: 'Numéro de téléphone',
  location: 'Localisation (district / secteur)',
  preferredLanguage: 'Langue préférée',
  haveAccount: 'Vous avez déjà un compte ?',
  noAccount: "Vous n'avez pas de compte ?",
  loginTitle: 'Bon retour',
  loginSubtitle: 'Connectez-vous pour poursuivre vos consultations.',
  registerTitle: 'Créez votre compte gratuit',
  registerSubtitle:
    "Obtenez les réponses d'agronomes vérifiés par texte, photo ou message vocal.",

  agronomistRegisterTitle:
    'Demander à rejoindre le panel des agronomes',
  agronomistRegisterSubtitle:
    "Rejoignez notre réseau professionnel d'agronomes. Les frais d'adhésion sont de 10000 FRW.",

  agronomistPaymentInstructions:
    "Votre candidature au panel des agronomes a été soumise. Pour rejoindre le panel, veuillez payer les frais d'adhésion de 10000 FRW au 0786802046, au nom de Thierry Niyogisubizo. Hinga Nexus vérifiera le paiement et examinera votre candidature avant d'approuver votre accès au panel.",

  agronomistEmailConfirmPaymentInstructions:
    "Votre compte a été créé, mais vous devez d'abord confirmer votre adresse e-mail. Connectez-vous ensuite avec la même adresse e-mail et le même mot de passe pour terminer votre candidature. Frais d'adhésion : 10000 FRW. Numéro de paiement : 0786802046. Bénéficiaire : Thierry Niyogisubizo. Hinga Nexus vérifiera le paiement et examinera votre candidature avant d'approuver votre accès au panel.",

  agronomistLoginNote:
    'Les agronomes s’inscrivent ici et sont approuvés par Hinga Nexus. Déjà approuvé ? Connectez-vous avec votre e-mail et mot de passe.',
  notBazaAccount:
    "Ce compte est un compte du personnel Hinga Nexus, pas un compte BazaAgronome. Veuillez créer un compte BazaAgronome distinct.",
  accountInactive:
    'Ce compte a été désactivé. Veuillez contacter Hinga Nexus.',
  invalidLogin: 'E-mail ou mot de passe incorrect.',
  emailTaken:
    'Un compte existe déjà avec cet e-mail. Veuillez vous connecter.',
  confirmEmail:
    'Compte créé. Vérifiez votre e-mail pour le confirmer, puis connectez-vous.',
  genericError: "Une erreur s'est produite. Veuillez réessayer.",
  dashboard: 'Tableau de bord',
  findAgronomists: 'Trouver un agronome',
  messages: 'Messages',
  profile: 'Mon profil',
  overview: 'Aperçu',
  reviews: 'Avis',
  search: 'Rechercher par nom, culture ou sujet…',
  specialization: 'Spécialisation',
  allSpecializations: 'Toutes les spécialisations',
  allLocations: 'Toutes les localisations',
  minExperience: 'Expérience',
  minRating: 'Note',
  any: 'Toutes',
  yearsPlus: '{n}+ ans',
  starsPlus: '{n}+ étoiles',
  yearsExp: "{n} ans d'expérience",
  reviewsCount: '{n} avis',
  newAgronomist: 'Nouveau',
  available: 'Disponible',
  busy: 'Occupé',
  offline: 'Hors ligne',
  chat: 'Discuter',
  verified: 'Vérifié',
  noAgronomists: 'Aucun agronome ne correspond à vos filtres.',
  inbox: 'Boîte de réception',
  noConversations: 'Aucune conversation pour le moment.',
  noConversationsFarmer:
    'Trouvez un agronome et appuyez sur Discuter pour commencer.',
  selectConversation: 'Sélectionnez une conversation pour commencer.',
  typeMessage: 'Écrivez un message…',
  send: 'Envoyer',
  recordVoice: 'Enregistrer un message vocal',
  recording: 'Enregistrement…',
  sendVoice: 'Envoyer le message vocal',
  cancel: 'Annuler',
  attachPhoto: 'Envoyer une photo',
  photo: 'Photo',
  voiceNote: 'Message vocal',
  read: 'Lu',
  sent: 'Envoyé',
  today: "Aujourd'hui",
  yesterday: 'Hier',
  back: 'Retour',
  uploading: 'Envoi…',
  micDenied:
    "L'accès au microphone a été refusé. Autorisez-le dans les paramètres du navigateur.",
  fileTooLarge: 'Le fichier est trop volumineux (8 Mo max).',
  sendFailed:
    "Le message n'a pas pu être envoyé. Veuillez réessayer.",
  rateTitle: 'Évaluez votre consultation',
  rateIntro:
    '{name} vous a-t-il aidé ? Votre note aide les autres agriculteurs à choisir.',
  writeReview: 'Écrivez un court avis (facultatif)',
  submit: 'Envoyer la note',
  skip: 'Ignorer',
  rateLater: 'Plus tard',
  thanksRating: 'Merci pour votre évaluation !',
  rateAgronomist: 'Évaluer',
  yourRating: 'Votre note',
  saveChanges: 'Enregistrer',
  saved: 'Enregistré',
  changePhoto: 'Changer la photo',
  bio: 'À propos de moi',
  qualifications: 'Qualifications',
  experienceYears: "Années d'expérience",
  availability: 'Disponibilité',
  jobTitle: 'Titre professionnel',
  languagesSpoken: 'Langues parlées (séparées par des virgules)',
  consultations: 'Consultations',
  uniqueUsers: 'Agriculteurs aidés',
  unreadMessages: 'Messages non lus',
  avgRating: 'Note moyenne',
  totalReviews: 'Avis',
  noReviews: "Pas encore d'avis.",
  recentReviews: 'Avis récents',
  loading: 'Chargement…',
  backToSite: 'Retour à Hinga Nexus',
  heroTitle:
    "Demandez à un agronome. Obtenez des conseils d'experts dès aujourd'hui.",
  heroText:
    "BazaAgronome met en relation les agriculteurs du Rwanda et d'Afrique avec des agronomes vérifiés. Envoyez une question, une photo de votre culture ou un message vocal et recevez des conseils pratiques en kinyarwanda, anglais, français ou kiswahili.",
  startFree: 'Commencer gratuitement',
  iAmAgronomist: 'Je suis agronome',
  howItWorks: 'Comment ça marche',
  step1: 'Créez un compte gratuit',
  step1Text:
    'Inscrivez-vous en moins d’une minute avec votre nom, e-mail et langue préférée.',
  step2: 'Choisissez un agronome',
  step2Text:
    'Recherchez par spécialisation, localisation, expérience et note.',
  step3: 'Discutez, partagez photos et messages vocaux',
  step3Text:
    'Décrivez le problème, envoyez des photos de vos cultures ou animaux et recevez des conseils en temps réel.',
  step4: 'Évaluez la consultation',
  step4Text:
    'Votre note maintient la qualité et aide les autres à choisir.',
  aboutTitle: 'À propos de BazaAgronome',
  aboutText:
    "BazaAgronome (« Demandez à un agronome ») est un service de conseil agricole numérique de Hinga Nexus, entreprise d'innovation agricole basée à Musanze, Province du Nord, Rwanda. Chaque agronome est enregistré et vérifié par notre équipe. Les conversations sont privées et automatiquement supprimées après 6 mois.",
  topAgronomists: 'Nos agronomes',
  topicsTitle: 'Sujets de consultation',
  faqTitle: 'Questions fréquentes',
  rateEligibleNote:
    "Vous pouvez évaluer un agronome après qu'il vous a répondu.",
  newMessage: 'Nouveau message',
  privacyNote:
    'Conversation privée. Les messages de plus de 6 mois sont supprimés automatiquement.',
  pendingVerification:
    'Votre profil d’agronome est en attente de vérification par Hinga Nexus. Les agriculteurs vous verront une fois vérifié.',
  loggedInAs: 'Connecté en tant que {name}',
  close: 'Fermer',
  agroPendingApproval:
    'Compte créé ! Votre profil d’agronome attend l’approbation de Hinga Nexus. Vous serez visible dans l’annuaire et recevrez les messages des agriculteurs une fois approuvé — vous pouvez compléter votre profil en attendant.',
  agroApplyNote:
    "Inscrivez-vous comme agronome. Votre profil sera examiné et approuvé par Hinga Nexus avant d'apparaître dans l'annuaire.",
  approve: 'Approuver',
};

const sw: BazaDict = {
  brand: 'BazaAgronome',
  tagline: 'Muulize Mtaalamu wa Kilimo',
  widgetSubtitle: 'Ushauri wa kitaalamu wa kilimo, kwa lugha yako',
  optFarmer: 'Mkulima / Mtumiaji',
  optFarmerDesc:
    'Jisajili au ingia ili kuzungumza na mtaalamu wa kilimo',
  optAgronomist: 'Mtaalamu wa kilimo',
  optAgronomistDesc: 'Fikia dashibodi yako ya mtaalamu',
  optAbout: 'Kuhusu BazaAgronome',
  optAboutDesc: 'Jifunze jinsi huduma inavyofanya kazi',
  openDashboard: 'Fungua dashibodi yangu',
  language: 'Lugha',
  login: 'Ingia',
  register: 'Fungua akaunti',
  logout: 'Toka',
  email: 'Barua pepe',
  password: 'Nenosiri',
  passwordHint: 'Angalau herufi 8',
  fullName: 'Jina kamili',
  phone: 'Namba ya simu',
  location: 'Mahali (wilaya / tarafa)',
  preferredLanguage: 'Lugha unayopendelea',
  haveAccount: 'Tayari una akaunti?',
  noAccount: 'Huna akaunti?',
  loginTitle: 'Karibu tena',
  loginSubtitle: 'Ingia ili kuendelea na mashauriano yako.',
  registerTitle: 'Fungua akaunti yako bure',
  registerSubtitle:
    'Pata majibu kutoka kwa wataalamu waliothibitishwa kwa maandishi, picha au sauti.',

  agronomistRegisterTitle:
    'Omba kujiunga na Jopo la Wataalamu wa Kilimo',
  agronomistRegisterSubtitle:
    'Jiunge na mtandao wetu wa wataalamu wa kilimo. Ada ya uanachama ni FRW 10000.',

  agronomistPaymentInstructions:
    'Ombi lako la kujiunga na Jopo la Wataalamu wa Kilimo limewasilishwa. Ili kujiunga na jopo, lipa ada ya uanachama ya FRW 10000 kupitia 0786802046, kwa jina la Thierry Niyogisubizo. Hinga Nexus itathibitisha malipo na kukagua ombi lako kabla ya kuidhinisha ufikiaji wa jopo.',

  agronomistEmailConfirmPaymentInstructions:
    'Akaunti yako imefunguliwa, lakini lazima kwanza uthibitishe barua pepe yako. Kisha ingia kwa kutumia barua pepe na nenosiri hilohilo ili kukamilisha ombi lako la kujiunga na jopo la wataalamu wa kilimo. Ada ya uanachama: FRW 10000. Namba ya malipo: 0786802046. Jina la mpokeaji: Thierry Niyogisubizo. Hinga Nexus itathibitisha malipo na kukagua ombi lako kabla ya kuidhinisha ufikiaji wa jopo.',

  agronomistLoginNote:
    'Wataalamu wanajisajili hapa na kuidhinishwa na Hinga Nexus. Tayari umethibitishwa? Ingia kwa barua pepe na nenosiri.',
  notBazaAccount:
    'Hii ni akaunti ya wafanyakazi wa Hinga Nexus, si akaunti ya BazaAgronome. Tafadhali jisajili akaunti tofauti.',
  accountInactive:
    'Akaunti hii imesimamishwa. Tafadhali wasiliana na Hinga Nexus.',
  invalidLogin: 'Barua pepe au nenosiri si sahihi.',
  emailTaken:
    'Akaunti yenye barua pepe hii tayari ipo. Tafadhali ingia.',
  confirmEmail:
    'Akaunti imefunguliwa. Thibitisha barua pepe yako kisha uingie.',
  genericError: 'Hitilafu imetokea. Tafadhali jaribu tena.',
  dashboard: 'Dashibodi',
  findAgronomists: 'Tafuta wataalamu',
  messages: 'Ujumbe',
  profile: 'Wasifu wangu',
  overview: 'Muhtasari',
  reviews: 'Maoni',
  search: 'Tafuta kwa jina, zao au mada…',
  specialization: 'Utaalamu',
  allSpecializations: 'Utaalamu wote',
  allLocations: 'Maeneo yote',
  minExperience: 'Uzoefu',
  minRating: 'Ukadiriaji',
  any: 'Yoyote',
  yearsPlus: 'Miaka {n}+',
  starsPlus: 'Nyota {n}+',
  yearsExp: 'Uzoefu wa miaka {n}',
  reviewsCount: 'Maoni {n}',
  newAgronomist: 'Mpya',
  available: 'Yupo',
  busy: 'Ana shughuli',
  offline: 'Hayupo',
  chat: 'Ongea',
  verified: 'Amethibitishwa',
  noAgronomists:
    'Hakuna mtaalamu anayelingana na vichujio vyako.',
  inbox: 'Kikasha',
  noConversations: 'Bado hakuna mazungumzo.',
  noConversationsFarmer:
    'Tafuta mtaalamu kisha bonyeza Ongea kuanza mashauriano.',
  selectConversation: 'Chagua mazungumzo ili kuanza.',
  typeMessage: 'Andika ujumbe…',
  send: 'Tuma',
  recordVoice: 'Rekodi ujumbe wa sauti',
  recording: 'Inarekodi…',
  sendVoice: 'Tuma ujumbe wa sauti',
  cancel: 'Ghairi',
  attachPhoto: 'Tuma picha',
  photo: 'Picha',
  voiceNote: 'Ujumbe wa sauti',
  read: 'Imesomwa',
  sent: 'Imetumwa',
  today: 'Leo',
  yesterday: 'Jana',
  back: 'Rudi',
  uploading: 'Inatuma…',
  micDenied:
    'Ruhusa ya kipaza sauti imekataliwa. Iruhusu kwenye mipangilio ya kivinjari.',
  fileTooLarge: 'Faili ni kubwa mno (kiwango cha juu 8 MB).',
  sendFailed: 'Ujumbe haukutumwa. Tafadhali jaribu tena.',
  rateTitle: 'Kadiria mashauriano yako',
  rateIntro:
    '{name} amekusaidia kiasi gani? Ukadiriaji wako huwasaidia wakulima wengine kuchagua.',
  writeReview: 'Andika maoni mafupi (si lazima)',
  submit: 'Tuma ukadiriaji',
  skip: 'Ruka',
  rateLater: 'Baadaye',
  thanksRating: 'Asante kwa ukadiriaji wako!',
  rateAgronomist: 'Kadiria',
  yourRating: 'Ukadiriaji wako',
  saveChanges: 'Hifadhi mabadiliko',
  saved: 'Imehifadhiwa',
  changePhoto: 'Badilisha picha',
  bio: 'Kunihusu',
  qualifications: 'Sifa za kitaaluma',
  experienceYears: 'Miaka ya uzoefu',
  availability: 'Upatikanaji',
  jobTitle: 'Cheo cha kitaaluma',
  languagesSpoken:
    'Lugha unazozungumza (tenganisha kwa koma)',
  consultations: 'Mashauriano',
  uniqueUsers: 'Wakulima uliowasaidia',
  unreadMessages: 'Ujumbe ambao haujasomwa',
  avgRating: 'Wastani wa ukadiriaji',
  totalReviews: 'Maoni',
  noReviews: 'Bado hakuna maoni.',
  recentReviews: 'Maoni ya hivi karibuni',
  loading: 'Inapakia…',
  backToSite: 'Rudi Hinga Nexus',
  heroTitle:
    'Muulize mtaalamu wa kilimo. Pata ushauri wa kitaalamu leo.',
  heroText:
    'BazaAgronome inawaunganisha wakulima wa Rwanda na Afrika na wataalamu wa kilimo waliothibitishwa. Tuma swali, picha ya zao lako au ujumbe wa sauti, upate ushauri wa vitendo kwa Kinyarwanda, Kiingereza, Kifaransa au Kiswahili.',
  startFree: 'Anza bure',
  iAmAgronomist: 'Mimi ni mtaalamu wa kilimo',
  howItWorks: 'Jinsi inavyofanya kazi',
  step1: 'Fungua akaunti bure',
  step1Text:
    'Jisajili chini ya dakika moja kwa jina, barua pepe na lugha unayopendelea.',
  step2: 'Chagua mtaalamu',
  step2Text: 'Tafuta kwa utaalamu, mahali, uzoefu na ukadiriaji.',
  step3: 'Ongea, tuma picha na sauti',
  step3Text:
    'Eleza tatizo, tuma picha za mazao au mifugo na upate ushauri papo hapo.',
  step4: 'Kadiria mashauriano',
  step4Text:
    'Ukadiriaji wako hudumisha ubora na huwasaidia wengine kuchagua.',
  aboutTitle: 'Kuhusu BazaAgronome',
  aboutText:
    'BazaAgronome ("Muulize Mtaalamu wa Kilimo") ni huduma ya kidijitali ya ushauri wa kilimo ya Hinga Nexus, kampuni ya ubunifu wa kilimo iliyoko Musanze, Jimbo la Kaskazini, Rwanda. Kila mtaalamu husajiliwa na kuthibitishwa na timu yetu. Mazungumzo ni ya siri na hufutwa kiotomatiki baada ya miezi 6.',
  topAgronomists: 'Kutana na wataalamu wetu',
  topicsTitle: 'Unachoweza kuuliza',
  faqTitle: 'Maswali yanayoulizwa mara kwa mara',
  rateEligibleNote:
    'Unaweza kumkadiria mtaalamu baada ya kukujibu.',
  newMessage: 'Ujumbe mpya',
  privacyNote:
    'Mazungumzo ya siri. Ujumbe wa zaidi ya miezi 6 hufutwa kiotomatiki.',
  pendingVerification:
    'Wasifu wako wa mtaalamu wa kilimo unasubiri kuthibitishwa na Hinga Nexus. Wakulima watakuona baada ya kuthibitishwa.',
  loggedInAs: 'Umeingia kama {name}',
  close: 'Funga',
  agroPendingApproval:
    'Akaunti imefunguliwa! Wasifu wako wa mtaalamu unasubiri kuidhinishwa na Hinga Nexus. Utaonekana kwenye orodha na kupokea ujumbe wa wakulima ukidhinishwa — unaweza kukamilisha wasifu wako katikati huo.',
  agroApplyNote:
    'Jisajili kama mtaalamu wa kilimo. Wasifu wako utakaguliwa na kuidhinishwa na Hinga Nexus kabla ya kuonekana kwenye orodha.',
  approve: 'Idhinisha',
};

const DICTS: Record<BazaLang, BazaDict> = {
  en,
  rw,
  fr,
  sw,
};

const STORAGE_KEY = 'baza_lang';

function initialLang(): BazaLang {
  const saved =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem(STORAGE_KEY)
      : null;

  if (
    saved === 'en' ||
    saved === 'rw' ||
    saved === 'fr' ||
    saved === 'sw'
  ) {
    return saved;
  }

  const nav =
    typeof navigator !== 'undefined'
      ? navigator.language.slice(0, 2)
      : 'en';

  return nav === 'fr' || nav === 'sw' || nav === 'rw' ? nav : 'en';
}

interface LangContextValue {
  lang: BazaLang;
  setLang: (l: BazaLang) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

export function BazaLangProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<BazaLang>(initialLang);
  const [brandOverride, setBrandOverride] = useState<string | null>(null);

  // The brand name is owner-editable in admin settings; pick it up when it
  // changes so every screen shows the saved name without a code change.
  useEffect(() => {
    let cancelled = false;

    supabase
      .from('baza_settings')
      .select('brand_name')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) {
          setBrandOverride(
            (data as { brand_name: string | null } | null)
              ?.brand_name?.trim() || null
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const setLang = useCallback((l: BazaLang) => {
    localStorage.setItem(STORAGE_KEY, l);
    setLangState(l);
  }, []);

  const t = useCallback(
    (key: Key, vars?: Record<string, string | number>) => {
      let s = DICTS[lang][key] ?? en[key];

      if (key === 'brand' && brandOverride) {
        s = brandOverride;
      }

      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          s = s.replace(`{${k}}`, String(v));
        }
      }

      return s;
    },
    [lang, brandOverride]
  );

  const value = useMemo(
    () => ({ lang, setLang, t }),
    [lang, setLang, t]
  );

  return (
    <LangContext.Provider value={value}>
      {children}
    </LangContext.Provider>
  );
}

export function useBazaT(): LangContextValue {
  const ctx = useContext(LangContext);

  if (!ctx) {
    throw new Error('useBazaT must be used within BazaLangProvider');
  }

  return ctx;
}