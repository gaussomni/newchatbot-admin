import { useContext } from 'react';
import { OrgContext } from '../contexts/OrgContext';

const useOrg = () => {
  return useContext(OrgContext);
};

export default useOrg;