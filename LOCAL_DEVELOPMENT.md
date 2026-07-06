# Local development

## Start DynamoDB Local

From `auditFunc`:

```powershell
npm.cmd run db:local:setup
```

This starts DynamoDB Local on port `8000` and creates the
`symmatics-winston-categories` table. Data is persisted in the ignored
`.dynamodb` directory.

## Start the local API

From the project root:

```powershell
sam build
sam local start-api --env-vars env.json
```

The audit Lambda uses `http://host.docker.internal:8000` from inside its SAM
container. Deployed Lambdas do not receive this endpoint and continue to use
AWS DynamoDB.

## Inspect local tables

```powershell
$env:AWS_ACCESS_KEY_ID = "local"
$env:AWS_SECRET_ACCESS_KEY = "local"
aws dynamodb list-tables --endpoint-url http://localhost:8000 --region local
aws dynamodb scan --table-name symmatics-winston-categories --endpoint-url http://localhost:8000 --region local
```

## Stop DynamoDB Local

From `auditFunc`:

```powershell
npm.cmd run db:local:down
```
