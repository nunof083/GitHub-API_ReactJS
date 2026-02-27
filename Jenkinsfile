pipeline {
  agent any

  tools { nodejs 'node22' }

  // triggers {
  //   pollSCM('H/1 * * * *') // Vérifie toutes les 1 minutes
  //   // Décommentez githubPush() si vous utilisez des webhooks GitHub
  //   // et enlevez le pollSCM ci-dessus.
  //   // githubPush() 
  // }

  stages {

    stage('Pull latest code') {
      steps {
        sh 'cd /var/www/Groupe10 && git pull origin main'
      }
    }

    
    stage('Install deps - backend') { 
      steps { 
        sh 'cd /var/www/Groupe10/backend && npm ci' 
      }
    }
    
    stage('Build backend') { 
      steps { 
        sh 'cd /var/www/Groupe10/backend && npm run build --if-present' 
      }
    }

    stage('Start backend') { 
      steps { 
        sh 'sudo systemctl restart groupe10-backend.service' 
      } 
    }
    
    stage('Install deps - frontend') { 
      steps { 
        sh 'cd /var/www/Groupe10/frontend && npm ci' 
      }
    }

    stage('Build frontend') { 
      steps { 
        sh 'cd /var/www/Groupe10/frontend && npm run build' 
      }
    }
    
    stage('Start frontend') { 
      steps { 
        sh 'sudo systemctl reload apache2.service'
      }
    }
  }
}
