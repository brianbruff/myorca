#!/bin/bash
# Remove only our install-owned symlink; preserve any unrelated /usr/bin/myorca-ide.
set -e

# RPM passes an instance count; dpkg passes the package lifecycle action.
case "${1-}" in
  0 | remove | purge) ;;
  *) exit 0 ;;
esac

link="/usr/bin/myorca-ide"

if [ -L "$link" ]; then
  target="$(readlink "$link" || true)"
  case "$target" in
    /opt/Myorca/*|/opt/myorca-ide/*|/opt/myorca/*)
      rm -f "$link"
      ;;
  esac
fi

exit 0
