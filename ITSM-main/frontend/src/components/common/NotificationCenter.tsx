import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Laptop, Key, FileText } from 'lucide-react';
import { useExpirations } from '@/hooks/useDashboard';
import { getContratAlerts } from '@/api/advanced_assets';
import type { ContratAlert } from '@/api/advanced_assets';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ isOpen, onClose, onToggle }) => {
  const { data: expirations } = useExpirations();
  const [contractAlerts, setContractAlerts] = useState<ContratAlert[]>([]);

  useEffect(() => {
    const fetchContracts = async () => {
      try {
        const alerts = await getContratAlerts();
        setContractAlerts(alerts);
      } catch (err) {
        console.error('Error loading contract alerts:', err);
      }
    };
    fetchContracts();
  }, [isOpen]);

  const warranties = expirations?.garanties_expirees || [];
  const licences = expirations?.licences_expirees || [];

  const totalAlerts = warranties.length + licences.length + contractAlerts.length;

  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="h-9 w-9 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-orange-300 dark:hover:border-orange-500 transition-all duration-200 relative"
      >
        <Bell size={16} className="text-gray-500 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400" />
        {totalAlerts > 0 && (
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
            {totalAlerts > 9 ? '9+' : totalAlerts}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg py-2 z-50 overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <span className="font-bold text-sm text-gray-900 dark:text-white tracking-tight">Centre de Notifications</span>
              {totalAlerts > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-[10px] font-bold">
                  {totalAlerts} alerte{totalAlerts > 1 ? 's' : ''}
                </span>
              )}
            </div>
            
            <div className="max-h-80 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800">
              {totalAlerts === 0 ? (
                <div className="px-4 py-8 text-center flex flex-col items-center justify-center">
                  <div className="h-12 w-12 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-2">
                    <Bell size={20} className="text-gray-300 dark:text-gray-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Aucune notification</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Vous êtes à jour !</p>
                </div>
              ) : (
                <div className="flex flex-col">
                  {/* Contract Alerts */}
                  {contractAlerts.map((contract) => (
                    <motion.div
                      key={`contract-${contract.id}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <div className="flex items-start space-x-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <div className="h-8 w-8 rounded-lg bg-red-105 dark:bg-red-950/40 text-red-650 dark:text-red-400 flex items-center justify-center shrink-0 mt-0.5">
                          <FileText size={16} />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-900 dark:text-white leading-snug">
                            Contrat arrivant à terme !
                          </span>
                          <span className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                            Contrat N° {contract.numero_contrat} ({contract.fournisseur_nom})
                          </span>
                          <span className="text-[10px] font-bold text-red-650 dark:text-red-400 mt-1">
                            Expire dans {contract.days_left} jour{contract.days_left > 1 ? 's' : ''} (le {new Date(contract.date_fin).toLocaleDateString('fr-FR')})
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {/* Warranties Alerts */}
                  {warranties.map((warranty) => (
                    <motion.div
                      key={`warranty-${warranty.id}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <Link
                        to={`/actifs?search=${warranty.numero_serie}`}
                        onClick={onClose}
                        className="flex items-start space-x-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <div className="h-8 w-8 rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 mt-0.5">
                          <Laptop size={16} />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-900 dark:text-white leading-snug">
                            Garantie expirant bientôt
                          </span>
                          <span className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                            {warranty.marque} {warranty.modele} (S/N: {warranty.numero_serie})
                          </span>
                          <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 mt-1">
                            {warranty.jours_restants} jour{warranty.jours_restants > 1 ? 's' : ''} restant{warranty.jours_restants > 1 ? 's' : ''}
                          </span>
                        </div>
                      </Link>
                    </motion.div>
                  ))}

                  {/* License Alerts */}
                  {licences.map((licence) => (
                    <motion.div
                      key={`licence-${licence.id}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <Link
                        to={`/licences?search=${licence.cle_licence}`}
                        onClick={onClose}
                        className="flex items-start space-x-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <div className="h-8 w-8 rounded-lg bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0 mt-0.5">
                          <Key size={16} />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-900 dark:text-white leading-snug">
                            Licence {licence.jours_restants < 0 ? 'expirée' : 'expirant bientôt'}
                          </span>
                          <span className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                            {licence.nom_logiciel} par {licence.editeur}
                          </span>
                          <span className={`text-[10px] font-bold mt-1 ${licence.jours_restants < 0 ? 'text-red-600 dark:text-red-400' : 'text-orange-600 dark:text-orange-400'}`}>
                            {licence.jours_restants < 0 
                              ? `Expirée depuis ${Math.abs(licence.jours_restants)} jour${Math.abs(licence.jours_restants) > 1 ? 's' : ''}`
                              : `${licence.jours_restants} jour${licence.jours_restants > 1 ? 's' : ''} restant${licence.jours_restants > 1 ? 's' : ''}`
                            }
                          </span>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
            {totalAlerts > 0 && (
              <div className="p-2 bg-gray-50 dark:bg-gray-800/50">
                <button 
                  onClick={onClose}
                  className="w-full py-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Fermer
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
