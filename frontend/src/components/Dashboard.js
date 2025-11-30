import React, {useState, useEffect} from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend,
  Filler 
} from 'chart.js';

// Styles CSS intégrés
const styles = {
  container: {
    padding: '15px',
    maxWidth: '1200px',
    margin: '0 auto',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: '#f5f7fa',
    minHeight: '100vh'
  },
  header: {
    textAlign: 'center',
    marginBottom: '20px',
    color: '#2c3e50'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '15px',
    marginBottom: '20px'
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '10px',
    padding: '15px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e1e8ed',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
  },
  cardHover: {
    transform: 'translateY(-1px)',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.12)'
  },
  sectionTitle: {
    color: '#34495e',
    borderBottom: '2px solid #3498db',
    paddingBottom: '6px',
    marginBottom: '12px',
    fontSize: '1.2rem',
    fontWeight: '600'
  },
  horizontalMetrics: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'nowrap'
  },
  metricItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: '1',
    minWidth: '80px',
    padding: '8px 5px',
    backgroundColor: '#f8f9fa',
    borderRadius: '6px',
    borderLeft: '3px solid #3498db'
  },
  metricValue: {
    fontSize: '1.4rem',
    fontWeight: 'bold',
    color: '#2c3e50',
    margin: '2px 0',
    lineHeight: '1.2'
  },
  metricLabel: {
    fontSize: '0.75rem',
    color: '#7f8c8d',
    textTransform: 'uppercase',
    fontWeight: '600',
    textAlign: 'center'
  },
  metricUnit: {
    fontSize: '0.7rem',
    color: '#95a5a6',
    marginLeft: '2px'
  },
  chartContainer: {
    backgroundColor: 'white',
    borderRadius: '10px',
    padding: '15px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    marginBottom: '20px'
  },
  alertItem: {
    backgroundColor: '#fff3cd',
    border: '1px solid #ffeaa7',
    borderRadius: '6px',
    padding: '8px 10px',
    marginBottom: '8px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    fontSize: '0.85rem'
  },
  alertCritical: {
    backgroundColor: '#f8d7da',
    border: '1px solid #f5c6cb'
  },
  alertIcon: {
    fontSize: '1rem',
    flexShrink: 0,
    marginTop: '2px'
  },
  alertContent: {
    flex: 1
  },
  alertType: {
    fontWeight: '600',
    fontSize: '0.8rem',
    color: '#2c3e50',
    marginBottom: '2px'
  },
  alertMessage: {
    fontSize: '0.75rem',
    color: '#34495e',
    marginBottom: '4px'
  },
  statusIndicator: {
    display: 'inline-block',
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    marginRight: '6px'
  },
  statusOnline: {
    backgroundColor: '#2ecc71'
  },
  statusOffline: {
    backgroundColor: '#e74c3c'
  },
  loading: {
    textAlign: 'center',
    padding: '15px',
    color: '#7f8c8d',
    fontSize: '0.9rem'
  },
  timestamp: {
    fontSize: '0.75rem',
    color: '#95a5a6',
    fontStyle: 'italic',
    marginTop: '8px'
  },
  // Styles pour la pagination
  pagination: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '15px',
    paddingTop: '10px',
    borderTop: '1px solid #e1e8ed'
  },
  paginationInfo: {
    fontSize: '0.8rem',
    color: '#7f8c8d'
  },
  paginationButtons: {
    display: 'flex',
    gap: '8px'
  },
  paginationButton: {
    padding: '6px 12px',
    border: '1px solid #ddd',
    backgroundColor: 'white',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.8rem',
    transition: 'all 0.2s ease'
  },
  paginationButtonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed'
  },
  paginationButtonActive: {
    backgroundColor: '#3498db',
    color: 'white',
    borderColor: '#3498db'
  },
  // Style pour les valeurs avec couleurs spécifiques
  tempValue: { color: '#e74c3c' },
  humidityValue: { color: '#3498db' },
  phValue: { color: '#2ecc71' }
};

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function Dashboard() {
  const [last, setLast] = useState(null);
  const [history, setHistory] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);
  
  // État pour la pagination des alertes
  const [currentAlertPage, setCurrentAlertPage] = useState(1);
  const [alertsPerPage] = useState(5);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setError(null);
        const baseUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3000';
        
        const [lastRes, historyRes, alertsRes] = await Promise.all([
          axios.get(`${baseUrl}/api/last`),
          axios.get(`${baseUrl}/api/history`),
          axios.get(`${baseUrl}/api/alerts`)
        ]);
        
        setLast(lastRes.data);
        setHistory(historyRes.data.reverse());
        setAlerts(alertsRes.data);
        setLoading(false);
      } catch (err) {
        console.error('Erreur de chargement:', err);
        setError('Impossible de charger les données');
        setLoading(false);
      }
    };

    fetchAll();
    const interval = setInterval(fetchAll, 3000);
    return () => clearInterval(interval);
  }, []);

  // Fonction pour formater les nombres avec 2 décimales
  const formatNumber = (num) => {
    if (num === null || num === undefined) return 'N/A';
    return parseFloat(num).toFixed(2);
  };

  // Pagination des alertes
  const indexOfLastAlert = currentAlertPage * alertsPerPage;
  const indexOfFirstAlert = indexOfLastAlert - alertsPerPage;
  const currentAlerts = alerts.slice(indexOfFirstAlert, indexOfLastAlert);
  const totalAlertPages = Math.ceil(alerts.length / alertsPerPage);

  const paginate = (pageNumber) => setCurrentAlertPage(pageNumber);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 11
          }
        }
      },
      title: {
        display: true,
        text: 'Évolution des mesures',
        font: {
          size: 14
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        bodyFont: {
          size: 11
        },
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += formatNumber(context.parsed.y);
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: {
            size: 10
          }
        }
      },
      y: {
        beginAtZero: false,
        ticks: {
          font: {
            size: 10
          },
          callback: function(value) {
            return formatNumber(value);
          }
        }
      }
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false
    }
  };

  const chartData = {
    labels: history.map(r => new Date(r.created_at).toLocaleTimeString()),
    datasets: [
      {
        label: 'Température (°C)',
        data: history.map(r => r.temperature),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.1)',
        tension: 0.4,
        fill: true,
        borderWidth: 1.5
      },
      {
        label: 'Humidité (%)',
        data: history.map(r => r.humidity),
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.1)',
        tension: 0.4,
        fill: true,
        borderWidth: 1.5
      },
      {
        label: 'pH',
        data: history.map(r => r.ph),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.1)',
        tension: 0.4,
        fill: true,
        borderWidth: 1.5
      },
    ]
  };

  const getAlertSeverity = (type) => {
    const criticalTypes = ['temperature', 'ph'];
    return criticalTypes.includes(type.toLowerCase()) ? 'critical' : 'warning';
  };

  if (loading && !last) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Chargement des données en temps réel...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={{ fontSize: '1.5rem', margin: '0 0 5px 0' }}>Tableau de bord de surveillance</h1>
        <p style={{ fontSize: '0.9rem', margin: '0 0 10px 0', color: '#7f8c8d' }}>
          Données en temps réel de l'environnement
        </p>
        {last && (
          <div>
            <span style={{...styles.statusIndicator, ...styles.statusOnline}}></span>
            <small style={styles.timestamp}>
              Dernière mise à jour: {new Date().toLocaleTimeString()}
            </small>
          </div>
        )}
      </header>

      {error && (
        <div style={{
          ...styles.alertItem, 
          ...styles.alertCritical, 
          marginBottom: '15px'
        }}>
          ⚠️ {error}
        </div>
      )}

      <div style={styles.grid}>
        {/* Carte des mesures actuelles - VERSION HORIZONTALE */}
        <div 
          style={{
            ...styles.card,
            ...(hoveredCard === 'current' ? styles.cardHover : {})
          }}
          onMouseEnter={() => setHoveredCard('current')}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <h2 style={styles.sectionTitle}>Mesures actuelles</h2>
          {last ? (
            <div style={styles.horizontalMetrics}>
              {/* Température */}
              <div style={styles.metricItem}>
                <div style={styles.metricLabel}>Température</div>
                <div style={{...styles.metricValue, ...styles.tempValue}}>
                  {formatNumber(last.temperature)}
                  <span style={styles.metricUnit}>°C</span>
                </div>
              </div>
              
              {/* Humidité */}
              <div style={styles.metricItem}>
                <div style={styles.metricLabel}>Humidité</div>
                <div style={{...styles.metricValue, ...styles.humidityValue}}>
                  {formatNumber(last.humidity)}
                  <span style={styles.metricUnit}>%</span>
                </div>
              </div>
              
              {/* pH */}
              <div style={styles.metricItem}>
                <div style={styles.metricLabel}>Niveau de pH</div>
                <div style={{...styles.metricValue, ...styles.phValue}}>
                  {formatNumber(last.ph)}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: '#95a5a6', fontSize: '0.9rem' }}>
              Aucune donnée disponible
            </div>
          )}
          {last && (
            <div style={styles.timestamp}>
              Mesure prise à: {new Date(last.created_at).toLocaleString()}
            </div>
          )}
        </div>

        {/* Carte des alertes avec pagination */}
        <div 
          style={{
            ...styles.card,
            ...(hoveredCard === 'alerts' ? styles.cardHover : {})
          }}
          onMouseEnter={() => setHoveredCard('alerts')}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <h2 style={styles.sectionTitle}>
            Alertes ({alerts.length})
          </h2>
          {alerts.length === 0 ? (
            <div style={{textAlign: 'center', color: '#27ae60', padding: '8px', fontSize: '0.9rem'}}>
              ✅ Aucune alerte active
            </div>
          ) : (
            <>
              <div>
                {currentAlerts.map(alert => (
                  <div 
                    key={alert.id}
                    style={{
                      ...styles.alertItem,
                      ...(getAlertSeverity(alert.type) === 'critical' ? styles.alertCritical : {})
                    }}
                  >
                    <span style={styles.alertIcon}>
                      {getAlertSeverity(alert.type) === 'critical' ? '🚨' : '⚠️'}
                    </span>
                    <div style={styles.alertContent}>
                      <div style={styles.alertType}>{alert.type}</div>
                      <div style={styles.alertMessage}>{alert.message}</div>
                      <div style={styles.timestamp}>
                        {new Date(alert.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalAlertPages > 1 && (
                <div style={styles.pagination}>
                  <div style={styles.paginationInfo}>
                    Page {currentAlertPage} sur {totalAlertPages}
                  </div>
                  <div style={styles.paginationButtons}>
                    <button
                      style={{
                        ...styles.paginationButton,
                        ...(currentAlertPage === 1 ? styles.paginationButtonDisabled : {})
                      }}
                      onClick={() => paginate(currentAlertPage - 1)}
                      disabled={currentAlertPage === 1}
                    >
                      Précédent
                    </button>
                    <button
                      style={{
                        ...styles.paginationButton,
                        ...(currentAlertPage === totalAlertPages ? styles.paginationButtonDisabled : {})
                      }}
                      onClick={() => paginate(currentAlertPage + 1)}
                      disabled={currentAlertPage === totalAlertPages}
                    >
                      Suivant
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Graphique */}
      <div 
        style={{
          ...styles.chartContainer,
          ...(hoveredCard === 'chart' ? styles.cardHover : {})
        }}
        onMouseEnter={() => setHoveredCard('chart')}
        onMouseLeave={() => setHoveredCard(null)}
      >
        <h2 style={styles.sectionTitle}>Historique des mesures</h2>
        <div style={{ height: '300px' }}>
          <Line data={chartData} options={chartOptions} />
        </div>
        <div style={styles.timestamp}>
          {history.length} mesures enregistrées • Mise à jour toutes les 3 secondes
        </div>
      </div>

      {/* Statistiques résumées */}
      {history.length > 0 && (
        <div style={styles.grid}>
          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>Statistiques température</h3>
            <div style={styles.horizontalMetrics}>
              <div style={styles.metricItem}>
                <div style={styles.metricLabel}>Moyenne</div>
                <div style={{...styles.metricValue, ...styles.tempValue}}>
                  {formatNumber(history.reduce((acc, curr) => acc + curr.temperature, 0) / history.length)}
                  <span style={styles.metricUnit}>°C</span>
                </div>
              </div>
              <div style={styles.metricItem}>
                <div style={styles.metricLabel}>Maximum</div>
                <div style={{...styles.metricValue, ...styles.tempValue}}>
                  {formatNumber(Math.max(...history.map(h => h.temperature)))}
                  <span style={styles.metricUnit}>°C</span>
                </div>
              </div>
              <div style={styles.metricItem}>
                <div style={styles.metricLabel}>Minimum</div>
                <div style={{...styles.metricValue, ...styles.tempValue}}>
                  {formatNumber(Math.min(...history.map(h => h.temperature)))}
                  <span style={styles.metricUnit}>°C</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}