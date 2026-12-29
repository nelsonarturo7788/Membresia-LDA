import { permanentRedirect } from 'next/navigation';

// La propuesta ya es el inicio oficial: esta dirección lleva a la portada.
export default function InicioPropuesta() {
  permanentRedirect('/');
}
