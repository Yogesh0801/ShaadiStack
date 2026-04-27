pipeline {
  agent any
  options {
    ansiColor('xterm')
    timestamps()
  }
  parameters {
    string(name: 'DOCKER_REGISTRY', defaultValue: '', description: 'Optional Docker registry endpoint, e.g. myregistry.azurecr.io. Leave blank to skip push.')
    string(name: 'DOCKER_TAG', defaultValue: '', description: 'Docker image tag. Defaults to build number when empty.')
    credentials(name: 'REGISTRY_CREDENTIALS_ID', description: 'Jenkins credentials ID for Docker registry login when pushing images.')
  }
  stages {
    stage('Build and Publish Microservices') {
      steps {
        script {
          def services = ['api-gateway', 'auth-service', 'listing-service', 'booking-service']
          def tasks = [:]
          for (int i = 0; i < services.size(); i++) {
            def service = services[i]
            tasks[service] = {
              node {
                stage("Process ${service}") {
                  dir(service) {
                    sh 'npm install'
                    def tag = params.DOCKER_TAG?.trim() ? params.DOCKER_TAG.trim() : env.BUILD_NUMBER
                    def imageName = params.DOCKER_REGISTRY?.trim() ? "${params.DOCKER_REGISTRY.trim()}/${service}:${tag}" : "${service}:${tag}"
                    sh "docker build -t ${imageName} ."
                    if (params.DOCKER_REGISTRY?.trim()) {
                      if (!params.REGISTRY_CREDENTIALS_ID?.trim()) {
                        error('REGISTRY_CREDENTIALS_ID is required when DOCKER_REGISTRY is provided.')
                      }
                      docker.withRegistry("https://${params.DOCKER_REGISTRY.trim()}", params.REGISTRY_CREDENTIALS_ID) {
                        sh "docker push ${imageName}"
                      }
                    } else {
                      echo 'DOCKER_REGISTRY is not configured. Skipping image push.'
                    }
                  }
                }
              }
            }
          }
          parallel tasks
        }
      }
    }
  }
  post {
    always {
      archiveArtifacts artifacts: '**/Dockerfile', allowEmptyArchive: true
    }
  }
}
