# Build Stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj and restore dependencies
COPY ["StudentLectureNoteAPI.csproj", "./"]
RUN dotnet restore "./StudentLectureNoteAPI.csproj"

# Copy the rest of the code and build
COPY . .
RUN dotnet build "StudentLectureNoteAPI.csproj" -c Release -o /app/build

# Publish Stage
FROM build AS publish
RUN dotnet publish "StudentLectureNoteAPI.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Final Stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 80
EXPOSE 443

COPY --from=publish /app/publish .

# Create Uploads directory
RUN mkdir -p /app/Uploads && chmod 777 /app/Uploads

ENV ASPNETCORE_URLS=http://+:80
ENTRYPOINT ["dotnet", "StudentLectureNoteAPI.dll"]
