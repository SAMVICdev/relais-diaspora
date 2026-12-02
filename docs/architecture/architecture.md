# Architecture — Relais Diaspora

## Choix général

Application en monolithe modulaire, organisée autour d’une API Laravel.
La PWA React utilise cette API. PostgreSQL stocke les données métier,
Redis sert au cache et aux files. Les appels audio passent par LiveKit.

## Schéma de déploiement

```mermaid
flowchart TB
    PWA["Navigateur / PWA React"]
    WAF["WAF ModSecurity + OWASP CRS"]
    NGINX["Nginx"]
    LK["LiveKit / WebRTC"]
    
    subgraph EDGE["Réseau EDGE"]
        WAF
        NGINX
        LK
    end

    subgraph APP["Réseau APP privé"]
        API["API Laravel /api/v1"]
        REVERB["Laravel Reverb"]
        WORKER["Worker Laravel"]
        PSP["Simulateur de paiement"]
    end

    subgraph DATA["Réseau DATA privé"]
        PG[("PostgreSQL")]
        REDIS[("Redis")]
    end

    PWA -->|"HTTPS"| WAF
    WAF --> NGINX
    NGINX -->|"API et PWA"| API
    NGINX -->|"WebSocket"| REVERB
    PWA -->|"Audio WebRTC avec jeton"| LK

    API --> PG
    API --> REDIS
    API --> REVERB
    API -->|"tâches en file"| REDIS
    WORKER --> REDIS
    WORKER --> PG
    API -->|"webhook signé"| PSP
    PSP -->|"résultat simulé"| API

    
