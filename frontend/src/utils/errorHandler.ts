export interface LoginError {
  field?: string;
  message: string;
  type: 'validation' | 'server' | 'network';
}

export interface LoginResult {
  success: boolean;
  message?: string;
  user?: any;
  token?: string;
}

export class ErrorHandler {
  static mapLoginError(result: LoginResult): LoginError {
    if (!result.success) {
      // Récupérer le message depuis différentes propriétés possibles
      const message = result.message?.toLowerCase() || '';
      const error = (result as any).error?.toLowerCase() || '';
      const code = (result as any).code?.toLowerCase() || '';
      
      // Vérifier d'abord le code spécifique
      if (code === 'rate_limit_login') {
        return {
          type: 'validation',
          message: "Trop de tentatives de connexion. Veuillez attendre avant de réessayer."
        };
      }
      
      switch (result.message) {
        case "Invalid credentials":
        case "User not found":
        case "Wrong password":
        case "Authentication failed":
        case "Unauthorized":
        case "Login failed":
          return {
            type: 'validation',
            message: "Nom d'utilisateur ou mot de passe incorrect"
          };
        case "User name and password are required":
        case "Missing credentials":
        case "Empty fields":
          return {
            type: 'validation',
            message: "Veuillez remplir tous les champs"
          };
        case "Impossible de contacter le serveur":
        case "Network error":
        case "Connection failed":
        case "Request timeout":
          return {
            type: 'network',
            message: "Problème de connexion. Vérifiez votre connexion internet."
          };
        case "Internal Server Error":
        case "Server error":
        case "Database error":
        case "Service unavailable":
          return {
            type: 'server',
            message: "Service temporairement indisponible. Réessayez dans quelques instants."
          };
        case "Account locked":
        case "User disabled":
        case "Account suspended":
          return {
            type: 'validation',
            message: "Compte temporairement inaccessible. Contactez le support."
          };
        case "Rate limit exceeded":
        case "Too many requests":
        case "Login attempts exceeded":
        case "Too Many Requests":
        case "Rate limited":
        case "RATE_LIMIT_LOGIN":
          return {
            type: 'validation',
            message: "Trop de tentatives de connexion. Veuillez attendre avant de réessayer."
          };
        default:
          // Détection par mots-clés pour capturer plus de cas
          if (message.includes('rate') || message.includes('too many') || message.includes('attempts') || 
              message.includes('limit') || message.includes('exceeded') || message.includes('rate_limit') ||
              error.includes('tentatives') || code.includes('rate_limit')) {
            return {
              type: 'validation',
              message: "Trop de tentatives de connexion. Veuillez attendre avant de réessayer."
            };
          }
          if (message.includes('credential') || message.includes('password') || message.includes('username') || 
              message.includes('login') || message.includes('auth') || message.includes('invalid') ||
              message.includes('incorrect') || message.includes('wrong') || message.includes('unauthorized') ||
              message.includes('denied') || message.includes('forbidden')) {
            return {
              type: 'validation',
              message: "Nom d'utilisateur ou mot de passe incorrect"
            };
          }
          if (message.includes('network') || message.includes('connection') || message.includes('timeout')) {
            return {
              type: 'network',
              message: "Problème de connexion. Vérifiez votre connexion internet."
            };
          }
          if (message.includes('server') || message.includes('internal') || message.includes('database')) {
            return {
              type: 'server',
              message: "Service temporairement indisponible. Réessayez dans quelques instants."
            };
          }
          
          // Si aucun mot-clé ne correspond, on assume que c'est un problème d'authentification
          // car c'est le cas le plus fréquent
          return {
            type: 'validation',
            message: "Nom d'utilisateur ou mot de passe incorrect"
          };
      }
    }
    
    return {
      type: 'validation',
      message: "Nom d'utilisateur ou mot de passe incorrect"
    };
  }

  static validateLoginForm(userName: string, password: string): LoginError[] {
    const errors: LoginError[] = [];
    
    // Validation simple - seulement vérifier si les champs sont vides
    if (!userName.trim()) {
      errors.push({
        field: 'userName',
        type: 'validation',
        message: 'Nom d\'utilisateur ou mot de passe incorrect'
      });
    }
    
    if (!password.trim()) {
      errors.push({
        field: 'password',
        type: 'validation',
        message: 'Nom d\'utilisateur ou mot de passe incorrect'
      });
    }
    
    return errors;
  }

  static sanitizeInput(input: string): string {
    return input.trim().replace(/[<>\"'&]/g, '');
  }

  static isNetworkError(error: any): boolean {
    return error.code === 'NETWORK_ERROR' || 
           error.message?.includes('fetch') || 
           error.message?.includes('Network') ||
           !navigator.onLine;
  }

  static getErrorSeverity(error: LoginError): 'low' | 'medium' | 'high' {
    switch (error.type) {
      case 'validation':
        return 'low';
      case 'network':
        return 'medium';
      case 'server':
        return 'high';
      default:
        return 'medium';
    }
  }

  static shouldRetryRequest(error: LoginError, attemptCount: number): boolean {
    if (attemptCount >= 3) return false;
    
    return error.type === 'network' || 
           (error.type === 'server' && !error.message.includes('credentials'));
  }
}