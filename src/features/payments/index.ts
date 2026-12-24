/**
 * Feature payments — le passage à l'action et le paiement des sprints (barrel) :
 * le sprint 1 (offert sur le premier projet), le paiement Wave d'un sprint, et la
 * validation par l'équipe. Lectures serveur : `@/features/payments/api` ;
 * actions : `@/features/payments/actions`.
 */
export { StartOffer, type StartOfferProps } from "./components/StartOffer";
export { PayWithWave, type PayWithWaveProps, type WaveMerchant } from "./components/PayWithWave";
export { PaymentsReview, type ReviewPayment } from "./components/PaymentsReview";
