FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build

WORKDIR /src

COPY ["ControleFinanceiro.API/ControleFinanceiro.API.csproj", "ControleFinanceiro.API/"]
COPY ["ControleFinanceiro.Application/ControleFinanceiro.Application.csproj", "ControleFinanceiro.Application/"]
COPY ["ControleFinanceiro.Data/ControleFinanceiro.Infra.Data.csproj", "ControleFinanceiro.Data/"]
COPY ["ControleFinanceiro.Domain/ControleFinanceiro.Domain.csproj", "ControleFinanceiro.Domain/"]

# ReadyToRun leva o código já compilado para o servidor: a API liga bem mais rápido no processador fraco do Render.
RUN dotnet restore "ControleFinanceiro.API/ControleFinanceiro.API.csproj" -r linux-x64 /p:PublishReadyToRun=true

COPY . .

WORKDIR "/src/ControleFinanceiro.API"

FROM build AS publish
RUN dotnet publish "ControleFinanceiro.API.csproj" -c Release --no-restore -r linux-x64 --self-contained false -o /app/publish /p:PublishReadyToRun=true /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS final

WORKDIR /app

COPY --from=publish /app/publish .

ENV ASPNETCORE_HTTP_PORTS=8080

EXPOSE 8080

ENTRYPOINT ["dotnet", "ControleFinanceiro.API.dll"]