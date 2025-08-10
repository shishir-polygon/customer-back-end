#!/bin/bash

echo "start updateAndRestart.sh"
set -e
MY_GITLAB=`cat mygitlab.txt`
echo "$MY_GITLAB"
# Delete the old repo
sudo rm -rf workdir/customer-back-end
cd workdir
git clone $MY_GITLAB
cp ../docker.env ./customer-back-end/.env.development
cp -r ../dist ././customer-back-end/dist
rm -rf ../dist
cd customer-back-end
echo dev | ./deploy.sh
echo "Server start!!!"