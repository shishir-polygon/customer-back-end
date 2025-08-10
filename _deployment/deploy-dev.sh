#!/bin/bash

echo "start deploy.sh"
set -e
ssh -i "key.pem" ubuntu@ec2-18-168-30-61.eu-west-2.compute.amazonaws.com 'bash' < ./_deployment/updateAndRestart-dev.sh