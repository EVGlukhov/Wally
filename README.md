Wallet
======

## Getting started

```sh
make up     # docker compose up (database + app replicas behind nginx)
make down   # stop and remove containers and volumes
```

Or:

```sh
docker compose up --build
```

- Use `make up background=yes` to run in the background. Add `log=yes` to follow all logs.
- Both replicas reload changes in `src/`. Run `make logs` to follow them.
- See `prisma/schema.prisma` for the models and `prisma/migrations/` for the data.
- For local editor types, optionally run `npm ci` with Node.js 24.
- Run `make down` to stop the services. The database is preserved.

# Wallet

## Getting started

```sh
make up     # Start database and application replicas behind Nginx
make down   # Stop services
```

Alternatively:

```sh
docker compose up --build
```

- Use `make up background=yes` to run in the background. Add `log=yes` to follow all logs.
- Both application replicas reload changes in `src/`. Run `make logs` to follow application logs.
- See `prisma/schema.prisma` for the database models and `prisma/migrations/` for database migrations.
- For local editor types, optionally run `npm ci` with Node.js 24.
- Run `make down` to stop the services.

## Architecture

The application runs two NestJS replicas behind an Nginx reverse proxy.

```text
                 Client
                   |
                   v
              Nginx :3000
                   |
             Load balancing
                /     \
               v       v
          App replica 1   App replica 2
               \       /
                \     /
                   |
                   v
              PostgreSQL
```

- **Nginx** — reverse proxy and load balancer.
- **NestJS** — GraphQL API, running in two replicas.
- **PostgreSQL** — persistent database.
- **Prisma** — database access and migrations.

Nginx discovers application replicas through Docker DNS and distributes incoming requests between available instances.

## GraphQL API

GraphQL endpoint:

```text
http://localhost:3000/graphql
```

Example query:

```graphql
query {
  user(name: "Alice") {
    name
    accounts {
      id
      currency
      balance
      available
    }
  }
}
```

The API returns user accounts with calculated balances and available amounts.

## Query Results

### Alice

| Account ID | Currency | Balance | Available |
|---:|:---:|---:|---:|
| 101 | USD | 5723.68 | 5723.68 |
| 102 | USD | 501.23 | 501.23 |
| 103 | EUR | 972.62 | 972.62 |
| 104 | GBP | 0.00 | 0.00 |

### Bob

| Account ID | Currency | Balance | Available |
|---:|:---:|---:|---:|
| 201 | USD | 620.57 | 620.57 |
| 202 | EUR | 309.40 | 309.40 |
| 203 | EUR | 150.00 | 150.00 |

### Charlie

| Account ID | Currency | Balance | Available |
|---:|:---:|---:|---:|
| 301 | USD | 1047.23 | 1047.23 |
| 302 | GBP | 0.00 | 0.00 |

## Running with multiple replicas

The application is configured to run two replicas using Docker Compose.

To check container status:

```sh
docker compose ps
```

To inspect application logs:

```sh
docker compose logs app
```

To inspect Nginx logs:

```sh
docker compose logs nginx
```
