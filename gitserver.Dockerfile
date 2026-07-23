FROM node:20-alpine
RUN apk add --no-cache git git-daemon
RUN git init --bare -b main /srv/git/practical.git && touch /srv/git/practical.git/git-daemon-export-ok
EXPOSE 9418
CMD ["git", "daemon", "--reuseaddr", "--base-path=/srv/git", "--export-all", "--enable=receive-pack", "--verbose", "/srv/git"]