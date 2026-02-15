const mongoose = require('mongoose');
const User = require('../models/User');
const Proposition = require('../models/Proposition');
const crypto = require('crypto');

mongoose.connect('mongodb://localhost:27017/chouaide').then(async () => {
  console.log('\n🚀 CRÉATION DE 8 PROPOSITIONS\n');
  
  const propositions_data = [
    {
      titre: "Cours de Mathématiques - Algèbre et Géométrie",
      description: "Cours particuliers en mathématiques pour collégiens et lycéens. Spécialisé en algèbre, géométrie et trigonométrie. Méthodes pédagogiques innovantes avec exercices pratiques.",
      categorie: "cours",
      competence: "Algèbre, Géométrie, Trigonométrie",
      niveau: "confirme",
      dispo: "flexible",
      prix: 25
    },
    {
      titre: "Tutorat en Calcul Intégral et Différentiel",
      description: "Aide spécialisée en calcul intégral et différentiel pour étudiants en L1/L2. Approche progressive avec exercices pratiques et exemples concrets.",
      categorie: "cours",
      competence: "Calcul, Analyse mathématique",
      niveau: "expert",
      dispo: "weekdays",
      prix: 30
    },
    {
      titre: "Dépannage et Support Informatique Professionnel",
      description: "Service de dépannage informatique complet : virus, ralentissements, installation logiciels, optimisation système. Support rapide et efficace.",
      categorie: "tech",
      competence: "Windows, MacOS, Linux, Réseaux",
      niveau: "confirme",
      dispo: "flexible",
      prix: 20
    },
    {
      titre: "Formation JavaScript et React Avancée",
      description: "Cours complets en JavaScript et React pour débutants et intermédiaires. Apprenez à créer des applications web modernes avec les meilleures pratiques.",
      categorie: "tech",
      competence: "JavaScript, React, Node.js, HTML/CSS",
      niveau: "expert",
      dispo: "evenings",
      prix: 35
    },
    {
      titre: "Design Graphique - Logo et Branding Complet",
      description: "Création de logos, identité visuelle et branding pour entreprises et particuliers. Design moderne et professionnel adapté à votre image.",
      categorie: "design",
      competence: "Photoshop, Illustrator, Figma, Branding",
      niveau: "confirme",
      dispo: "flexible",
      prix: 40
    },
    {
      titre: "Retouche Photo Professionnelle et Édition",
      description: "Service de retouche photo professionnelle, correction couleur, édition d'images pour réseaux sociaux ou impressions. Résultats de qualité studio.",
      categorie: "design",
      competence: "Photoshop, Lightroom, Édition vidéo",
      niveau: "confirme",
      dispo: "flexible",
      prix: 15
    },
    {
      titre: "Cours d'Anglais - Tous Niveaux",
      description: "Cours d'anglais personnalisés pour tous les niveaux : débutant à avancé. Conversation, grammaire, préparation examens (TOEIC, IELTS, Cambridge).",
      categorie: "langues",
      competence: "Anglais courant, TOEIC, IELTS, Cambridge",
      niveau: "expert",
      dispo: "flexible",
      prix: 28
    },
    {
      titre: "Traduction Français-Anglais Professionnelle",
      description: "Service de traduction professionnelle pour documents, sites web, emails commerciaux. Traductions de qualité avec respect du contexte culturel.",
      categorie: "traduction",
      competence: "Traduction FR-EN-FR, Relecture, Correction",
      niveau: "confirme",
      dispo: "flexible",
      prix: 22
    }
  ];
  
  let created_count = 0;
  let categories = {};
  
  for (let i = 0; i < propositions_data.length; i++) {
    const data = propositions_data[i];
    const username = `prof_${crypto.randomBytes(4).toString('hex')}`;
    const email = `${username}@chouaide.test`;
    
    // Créer l'utilisateur
    const user = new User({
      username: username,
      email: email,
      password: 'password123'
    });
    
    const savedUser = await user.save();
    
    // Créer la proposition
    const prop = new Proposition({
      userId: savedUser._id,
      nom: username,
      titre: data.titre,
      description: data.description,
      categorie: data.categorie,
      competence: data.competence,
      niveau: data.niveau,
      dispo: data.dispo,
      email: email,
      contact: "06 12 34 56 78",
      prix: data.prix,
      status: 'approved',
      isVisible: true
    });
    
    await prop.save();
    
    created_count++;
    categories[data.categorie] = (categories[data.categorie] || 0) + 1;
    
    console.log(`  ✅ [${i+1}/8] ${data.titre.substring(0, 50)}...`);
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('📊 RÉSUMÉ');
  console.log('='.repeat(80));
  
  console.log(`\n✅ ${created_count} propositions créées avec succès!\n`);
  console.log('📌 Distribution par catégorie:');
  
  const cat_names = {
    'cours': 'COURS PARTICULIERS',
    'tech': 'DÉPANNAGE INFORMATIQUE',
    'design': 'DESIGN & CRÉATIF',
    'langues': 'LANGUES',
    'traduction': 'TRADUCTION'
  };
  
  for (const [cat, count] of Object.entries(categories)) {
    console.log(`   • ${cat_names[cat]}: ${count} proposition(s)`);
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('🎯 CE QUI A ÉTÉ AJOUTÉ:');
  console.log('='.repeat(80));
  
  console.log(`
✅ 8 PROPOSITIONS CRÉÉES AU TOTAL:

  📚 COURS (2):
     • Cours de Mathématiques - Algèbre et Géométrie (25€/h)
     • Tutorat en Calcul Intégral et Différentiel (30€/h)

  💻 TECH (2):
     • Dépannage et Support Informatique Professionnel (20€/h)
     • Formation JavaScript et React Avancée (35€/h)

  🎨 DESIGN (2):
     • Design Graphique - Logo et Branding Complet (40€/h)
     • Retouche Photo Professionnelle et Édition (15€/h)

  🌍 LANGUES (1):
     • Cours d'Anglais - Tous Niveaux (28€/h)

  📝 TRADUCTION (1):
     • Traduction Français-Anglais Professionnelle (22€/h)

✨ TESTEZ-LES:
  📍 Accédez à http://localhost:3000/profils
  📍 Ou filtrez par catégorie:
     ✓ /profils?categorie=cours
     ✓ /profils?categorie=tech
     ✓ /profils?categorie=design
     ✓ /profils?categorie=langues
     ✓ /profils?categorie=traduction
  `);
  
  console.log('='.repeat(80) + '\n');
  
  process.exit(0);
}).catch(e => {
  console.error('❌ Erreur:', e.message);
  process.exit(1);
});
