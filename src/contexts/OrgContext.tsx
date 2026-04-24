import { createContext, useEffect, useState, ReactNode, type Dispatch, type SetStateAction } from 'react';
import { getOrganizationByIdService } from '../services/organizations/get';

export interface IOrgContext {
  orgId: string | null;
  orgName: string | null;
  setOrgId: Dispatch<SetStateAction<string | null>>;
  setOrgName: Dispatch<SetStateAction<string | null>>;
  setOrgData: (id: string, name: string) => void;
  clearOrgData: () => void;
}

const defaultState: IOrgContext = {
  orgId: null,
  orgName: null,
  setOrgId: () => { },
  setOrgName: () => { },
  setOrgData: () => { },
  clearOrgData: () => { }
};

export const OrgContext = createContext<IOrgContext>(defaultState);

const OrgProvider = ({ children }: { children: ReactNode }) => {
  const [orgId, setOrgId] = useState<string | null>(localStorage.getItem('orgId'));
  const [orgName, setOrgName] = useState<string | null>(localStorage.getItem('orgName'));

  useEffect(() => {
    const handleSync = () => {
      setOrgId(localStorage.getItem('orgId'));
      setOrgName(localStorage.getItem('orgName'));
    };

    window.addEventListener('org-changed', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('org-changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  // Busca o nome da organização se tivermos o ID mas não o nome (ex: após o login)
  useEffect(() => {
    if (orgId && !orgName) {
      getOrganizationByIdService(orgId).then(org => {
        if (org) {
          const id = org.id || org._id;
          const name = org.name;
          if (id && name) setOrgData(id, name);
        }
      }).catch(err => console.error("Erro ao carregar nome da org:", err));
    }
  }, [orgId, orgName]);

  const setOrgData = (id: string, name: string) => {
    setOrgId(id);
    setOrgName(name);
    localStorage.setItem('orgId', id);
    localStorage.setItem('orgName', name);
  };

  const clearOrgData = () => {
    setOrgId(null);
    setOrgName(null);
    localStorage.removeItem('orgId');
    localStorage.removeItem('orgName');
  };

  return (
    <OrgContext.Provider 
        value={{ 
            orgId, 
            orgName, 
            setOrgId,
            setOrgName,
            setOrgData, 
            clearOrgData 
        }}
    >
      {children}
    </OrgContext.Provider>
  );
};

export default OrgProvider;