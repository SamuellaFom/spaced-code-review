# language: fr
Fonctionnalité: Promotion d'une fiche conforme
  En tant qu'utilisateur connecté,
  je souhaite que les fiches conformes passent au niveau supérieur.

  Scénario: Une fiche conforme passe au niveau supérieur
    Étant donné que je crée une fiche "src/order/OrderService.ts" sur la complexité cyclomatique avec un seuil de 10
    Quand je démarre la session de revue du jour
    Et que je saisis la mesure 8 pour cette fiche
    Et que je valide la revue
    Alors la fiche est au niveau 2
