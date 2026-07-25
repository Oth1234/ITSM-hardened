from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


User = get_user_model()


class PublicRegistrationSecurityTests(APITestCase):
    def test_public_registration_cannot_assign_privileged_fields(self):
        response = self.client.post(
            reverse("v1:public_register"),
            {
                "email": "attacker@example.test",
                "nom": "Attack",
                "prenom": "User",
                "password": "SecurePass123!@#",
                "role": User.Role.SUPER_ADMIN,
                "direction": "00000000-0000-0000-0000-000000000001",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(email="attacker@example.test")
        self.assertEqual(user.role, User.Role.EMPLOYEE)
        self.assertIsNone(user.direction)

