# Bu Dockerfile'ın build context'i REPO KÖKÜ olmalıdır (npm workspaces nedeniyle):
#   docker build -f frontend/Dockerfile .
# docker-compose.yml bunu otomatik olarak doğru şekilde çağırır.
#
# NOT: Stage isimleri "frontend_" önekiyle benzersiz tutulur — backend/Dockerfile ile aynı
# isimde stage'ler (örn. "base", "build") kullanılırsa, `docker compose build` bunları bake
# ile birlikte derlerken katman/isim çakışması yaşayabiliyor (bir imajın içine diğerinin
# dosyaları sızabiliyor).

FROM node:22-alpine AS frontend_base
WORKDIR /app

FROM frontend_base AS frontend_deps
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package.json
COPY packages/shared-types/package.json packages/shared-types/package.json
# --ignore-scripts: kök package.json'daki postinstall (shared-types build) bu aşamada henüz
# kaynak kodu kopyalanmadığı için çalışamaz; build aşamasında açıkça tekrar çalıştırılıyor.
RUN npm ci --ignore-scripts

FROM frontend_deps AS frontend_build
COPY packages/shared-types packages/shared-types
COPY frontend frontend
RUN npm run build --workspace=packages/shared-types
RUN npm run build --workspace=frontend

FROM frontend_base AS frontend_runtime
ENV NODE_ENV=production
# Next.js standalone çıktısı, gerekli node_modules alt kümesini kendi içine zaten toplar.
COPY --from=frontend_build /app/frontend/.next/standalone ./
COPY --from=frontend_build /app/frontend/.next/static ./frontend/.next/static
COPY --from=frontend_build /app/frontend/public ./frontend/public

WORKDIR /app/frontend
EXPOSE 3000
ENV PORT=3000
# Next.js standalone sunucusu bazı ortamlarda os.hostname()'i çözüp yalnızca o arayüze
# bağlanabiliyor; konteyner içinde her zaman tüm arayüzlere bağlanması garantilenir.
ENV HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
