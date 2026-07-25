from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.utils import timezone
from datetime import timedelta
from django.db.models import Count
from assets.models import Actif, Contrat
from authentication.permissions import IsAdminUser

class ContratAlertsView(APIView):
    """
    Returns alerts for contracts expiring in less than 7 days
    """
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def get(self, request):
        today = timezone.now().date()
        one_week_from_now = today + timedelta(days=7)
        
        # Expiring contracts (where date_fin is between today and 7 days from now)
        expiring = Contrat.objects.filter(date_fin__range=[today, one_week_from_now])
        
        data = []
        for c in expiring:
            days_left = (c.date_fin - today).days
            data.append({
                "id": str(c.id),
                "numero_contrat": c.numero_contrat,
                "fournisseur_nom": c.fournisseur.nom,
                "date_fin": c.date_fin.strftime("%Y-%m-%d"),
                "type_contrat": c.type_contrat,
                "days_left": days_left
            })
            
        return Response(data, status=status.HTTP_200_OK)

class StockSituationView(APIView):
    """
    Returns statistical summary of assets with status 'en_stock'
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Count by asset type
        by_type = Actif.objects.filter(statut='en_stock').values('type').annotate(count=Count('id'))
        
        # Count by direction
        by_direction = Actif.objects.filter(statut='en_stock').values('direction__nom').annotate(count=Count('id'))
        
        # Total counts by status to give overview
        by_status = Actif.objects.values('statut').annotate(count=Count('id'))
        
        return Response({
            "by_type": list(by_type),
            "by_direction": [
                {"direction": d['direction__nom'] or "Non spécifiée", "count": d['count']}
                for d in by_direction
            ],
            "by_status": list(by_status)
        }, status=status.HTTP_200_OK)
