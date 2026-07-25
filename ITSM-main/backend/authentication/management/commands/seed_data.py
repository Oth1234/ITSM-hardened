import uuid
from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from django.contrib.auth import get_user_model
from organizations.models import Direction
from assets.models import Actif, Attribution, Licence

User = get_user_model()

class Command(BaseCommand):
    help = "Génère des données de test (seed) pour l'application SIGAI"

    def handle(self, *args, **options):
        self.stdout.write("Début de la génération des données...")

        # 1. Supprimer les données existantes pour repartir à zéro
        Licence.objects.all().delete()
        Attribution.objects.all().delete()
        Actif.objects.all().delete()
        User.objects.all().delete()
        Direction.objects.all().delete()

        # 2. Créer les directions
        dsi = Direction.objects.create(nom="Direction des Systèmes d'Information (DSI)", responsable="M. Ahmed Alaoui")
        drh = Direction.objects.create(nom="Direction des Ressources Humaines", responsable="Mme. Fatim-Zahra Bennani")
        df = Direction.objects.create(nom="Direction Financière", responsable="M. Kamal Tazi")
        dg = Direction.objects.create(nom="Direction Générale", responsable="Mme. Salma Filali")

        self.stdout.write("Directions creees.")

        # 3. Créer les utilisateurs (conformes à la politique de mots de passe de 12+ chars, maj, spec)
        pwd = "Password123!@#"
# ...
        # Admin DSI
        admin = User.objects.create_superuser(
            email="admin@ministere.gov.ma",
            nom="DSI",
            prenom="Admin",
            role="super_admin",
            direction=dsi
        )
        admin.set_password(pwd)
        admin.save()

        # Chef de service (DSI)
        chef_dsi = User.objects.create_user(
            email="chef.dsi@ministere.gov.ma",
            nom="Alaoui",
            prenom="Ahmed",
            role="service_manager",
            direction=dsi
        )
        chef_dsi.set_password(pwd)
        chef_dsi.save()

        # Chef de service (RH)
        chef_rh = User.objects.create_user(
            email="chef.rh@ministere.gov.ma",
            nom="Bennani",
            prenom="Fatim-Zahra",
            role="service_manager",
            direction=drh
        )
        chef_rh.set_password(pwd)
        chef_rh.save()

        # Agent saisisseur
        agent = User.objects.create_user(
            email="agent@ministere.gov.ma",
            nom="El Idrissi",
            prenom="Youssef",
            role="it_operator",
            direction=dsi
        )
        agent.set_password(pwd)
        agent.save()

        # Auditeur
        auditeur = User.objects.create_user(
            email="auditeur@ministere.gov.ma",
            nom="Sabbahi",
            prenom="Khalid",
            role="auditeur",
            direction=dg
        )
        auditeur.set_password(pwd)
        auditeur.save()

        # Employee (non-admin/non-dsi, target for attributions)
        employe_rh = User.objects.create_user(
            email="rh1@ministere.gov.ma",
            nom="Jamil",
            prenom="Imane",
            role="employee",
            direction=drh
        )
        employe_rh.set_password(pwd)
        employe_rh.save()

        self.stdout.write("Utilisateurs crees.")

        # 4. Créer des actifs informatiques
        today = timezone.now().date()

        # Ordinateur 1 (En stock)
        pc1 = Actif.objects.create(
            type=Actif.Type.PC,
            marque="Dell",
            modele="Latitude 5440",
            numero_serie="DELL-5440-001",
            statut=Actif.Statut.EN_STOCK,
            date_achat=today - timedelta(days=180),
            fin_garantie=today + timedelta(days=540),
            localisation="Magasin Central DSI",
            direction=dsi,
            created_by=admin
        )

        # Ordinateur 2 (Attribué)
        pc2 = Actif.objects.create(
            type=Actif.Type.PC,
            marque="HP",
            modele="EliteBook 840 G10",
            numero_serie="HP-840-002",
            statut=Actif.Statut.ATTRIBUE,
            date_achat=today - timedelta(days=365),
            fin_garantie=today + timedelta(days=730),
            localisation="Bureau 102 - RH",
            direction=drh,
            created_by=admin
        )

        # Ordinateur 3 (En panne)
        pc3 = Actif.objects.create(
            type=Actif.Type.PC,
            marque="Lenovo",
            modele="ThinkPad T14",
            numero_serie="LENOVO-T14-003",
            statut=Actif.Statut.EN_PANNE,
            date_achat=today - timedelta(days=500),
            fin_garantie=today - timedelta(days=135), # Garantie expirée
            localisation="Atelier de réparation",
            direction=dsi,
            created_by=admin,
            notes="Problème de carte mère."
        )

        # Ordinateur 4 (Réformé)
        pc4 = Actif.objects.create(
            type=Actif.Type.PC,
            marque="Dell",
            modele="OptiPlex 3080",
            numero_serie="DELL-3080-004",
            statut=Actif.Statut.REFORME,
            date_achat=today - timedelta(days=1800),
            fin_garantie=today - timedelta(days=705),
            localisation="Zone de rebut",
            direction=df,
            created_by=admin,
            notes="Obsolescence technique."
        )

        # Serveur 1 (En stock)
        serv1 = Actif.objects.create(
            type=Actif.Type.SERVEUR,
            marque="HPE",
            modele="ProLiant DL380 Gen11",
            numero_serie="HPE-DL380-005",
            statut=Actif.Statut.EN_STOCK,
            date_achat=today - timedelta(days=60),
            fin_garantie=today + timedelta(days=1035),
            localisation="Datacenter DSI - Rack A2",
            direction=dsi,
            created_by=admin
        )

        # Routeur 1 (Attribué)
        rout1 = Actif.objects.create(
            type=Actif.Type.ROUTEUR,
            marque="Cisco",
            modele="ISR 4331",
            numero_serie="CISCO-4331-006",
            statut=Actif.Statut.ATTRIBUE,
            date_achat=today - timedelta(days=730),
            fin_garantie=today + timedelta(days=365),
            localisation="Local Technique RDC",
            direction=dsi,
            created_by=admin
        )

        # Ordinateur 5 (Expiring warranty <30 days)
        pc5 = Actif.objects.create(
            type=Actif.Type.PC,
            marque="HP",
            modele="ProBook 450 G8",
            numero_serie="HP-450-007",
            statut=Actif.Statut.ATTRIBUE,
            date_achat=today - timedelta(days=1065),
            fin_garantie=today + timedelta(days=15), # Garantie expire dans 15 jours
            localisation="Bureau 205 - Finance",
            direction=df,
            created_by=admin
        )

        self.stdout.write("Actifs informatiques crees.")

        # 5. Créer des attributions
        # Active attribution for pc2 to employe_rh
        Attribution.objects.create(
            actif=pc2,
            user=employe_rh,
            date_debut=today - timedelta(days=300),
            notes="PC portable pour le travail quotidien",
            created_by=admin
        )

        # Active attribution for rout1 to chef_dsi
        Attribution.objects.create(
            actif=rout1,
            user=chef_dsi,
            date_debut=today - timedelta(days=700),
            notes="Routeur de service DSI",
            created_by=admin
        )

        # Active attribution for pc5 to chef_rh
        Attribution.objects.create(
            actif=pc5,
            user=chef_rh,
            date_debut=today - timedelta(days=1000),
            notes="Attribution professionnelle",
            created_by=admin
        )

        # Historical closed attribution
        closed_attr = Attribution.objects.create(
            actif=pc1,
            user=chef_dsi,
            date_debut=today - timedelta(days=170),
            date_fin=today - timedelta(days=100),
            notes="Pour test temporaire",
            created_by=admin
        )

        self.stdout.write("Attributions creees.")

        # 6. Créer des licences
        # License active
        Licence.objects.create(
            nom_logiciel="Microsoft Office 2021 Professional Plus",
            editeur="Microsoft",
            nb_postes=50,
            date_expiration=today + timedelta(days=365),
            cle_licence="XNX-YYYY-ZZZZ-WWWW-KKKK",
            actif=pc2
        )

        # License expiring soon (<30 days)
        Licence.objects.create(
            nom_logiciel="Kaspersky Endpoint Security",
            editeur="Kaspersky Labs",
            nb_postes=20,
            date_expiration=today + timedelta(days=10), # Expire dans 10 jours
            cle_licence="KASP-12345-67890-ABCDE",
            actif=pc5
        )

        self.stdout.write("Licences creees.")
        self.stdout.write("Generation de seed reussie !")
