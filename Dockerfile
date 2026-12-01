FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY Backend/Eldnet.Api/Eldnet.Api.csproj Backend/Eldnet.Api/
RUN dotnet restore Backend/Eldnet.Api/Eldnet.Api.csproj

COPY Backend/ Backend/
RUN dotnet publish Backend/Eldnet.Api/Eldnet.Api.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://0.0.0.0:10000
EXPOSE 10000

ENTRYPOINT ["dotnet", "Eldnet.Api.dll"]
