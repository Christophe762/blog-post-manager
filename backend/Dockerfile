FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

COPY BlogPostManager.Api/BlogPostManager.Api.csproj BlogPostManager.Api/

RUN dotnet restore BlogPostManager.Api/BlogPostManager.Api.csproj

COPY BlogPostManager.Api/ BlogPostManager.Api/

RUN dotnet publish BlogPostManager.Api/BlogPostManager.Api.csproj \
    --configuration Release \
    --output /app/publish \
    --no-restore \
    /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .

ENV ASPNETCORE_HTTP_PORTS=8080

EXPOSE 8080

USER $APP_UID

ENTRYPOINT ["dotnet", "BlogPostManager.Api.dll"]