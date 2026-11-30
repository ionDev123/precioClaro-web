# Precio Claro Web

Cliente React/Vite para Precio Claro. El backend NestJS es un servicio independiente en `../precioclaro-api`.

## Requisitos

- Node.js 24 o superior.
- pnpm.
- La API NestJS disponible en `http://127.0.0.1:3001` durante desarrollo.

## Desarrollo

Terminal 1, iniciar el backend. Sigue primero los pasos del README de `precioclaro-api` para levantar PostgreSQL y crear la cuenta propietaria.

```bash
cd ../precioclaro-api
pnpm start:dev
```

Terminal 2, iniciar la web:

```bash
pnpm install
pnpm dev
```

La aplicación queda en `http://localhost:5173`. Vite reenvía `/api` al servidor Nest configurado en `API_PROXY_TARGET` (por defecto `http://127.0.0.1:3001`). No hay API ni almacenamiento de servidor en este proyecto frontend.

## Producción

El frontend se compila por separado con:

```bash
pnpm build
```

Sirve `dist/` desde el proveedor web elegido y configura el reverse proxy para reenviar `/api/*` a la API NestJS. Ambos deben exponerse bajo el mismo origen HTTPS para que funcione la cookie de sesión.

## Guías

- [Tutorial de presentación](./GUIA_PRESENTACION.md)
- [Backend NestJS y despliegue](../precioclaro-api/README.md)
