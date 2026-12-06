alias dc='docker-compose'
#alias subl='subl3'
alias open='xdg-open'

# Full system update, including AUR packages, without questions (approve in the password window).
alias yolo='pamac upgrade --aur --no-confirm'
alias dotconfig='/usr/bin/git --git-dir=$HOME/.dotfiles/ --work-tree=$HOME'
alias dotfiles='dotconfig'

alias cleanorig='find . -name "*.orig" -delete'
