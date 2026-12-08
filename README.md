# Río de escarcha

Necesitas Node.js 18 o superior.

    npm install
    npm run dev      # abre el juego
    npm run build    # genera dist/

## Controles
Ratón/dedo o flechas/WASD para patinar, Espacio para saltar.
En el aire: ← → giro, ↑ ↓ mortales, Q spagat, E agarre, R estrella, F Biellmann.

## Código (src/)
- core.ts: cámara, luces, forma del río
- ice.ts: textura del hielo
- world.ts: orillas, islas, rampas, vegetación y luces
- skater.ts: la patinadora
- effects.ts: huella, escarcha, destellos y nieve
- game.ts: controles, física, trucos y bucle

Three.js está fijado en 0.128 para conservar el mismo aspecto.
