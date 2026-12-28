import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Patient, PrimaryColor } from '../../types/psicodoc';
import { COLOR_PALETTES } from '../../constants/psicodoc';
import { Icons } from './Icons';
import { usePatients } from '@/hooks/usePatients';
import { AppDialog } from './AppDialog';

interface PatientsViewProps {
  patients: Patient[];
  setPatients: React.Dispatch<React.SetStateAction<Patient[]>>;
  primaryColor: PrimaryColor;
  onSelectPatient: (patient: Patient) => void;
}

export const PatientsView: React.FC<PatientsViewProps> = ({
  patients,
  setPatients,
  primaryColor,
  onSelectPatient,
}) => {
  const palette = COLOR_PALETTES[primaryColor];
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('q') || '';
  const updateSearch = (value: string) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value.trim()) next.set('q', value);
      else next.delete('q');
      return next;
    }, { replace: true });
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPatient, setNewPatient] = useState({ name: '', responsibleName: '', responsiblePhone: '', birthDate: '' });
  const { addPatient, isLoading } = usePatients(patients, setPatients);

  const filteredPatients = useMemo(() => {
    if (!search.trim()) return patients;
    return patients.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [patients, search]);

  const handleAddPatient = async () => {
    if (!newPatient.name.trim()) return;
    
    const result = await addPatient({
      name: newPatient.name.trim(),
      responsibleName: newPatient.responsibleName.trim() || undefined,
      responsiblePhone: newPatient.responsiblePhone.trim() || undefined,
      birthDate: newPatient.birthDate || undefined,
    });

    if (result) {
      setNewPatient({ name: '', responsibleName: '', responsiblePhone: '', birthDate: '' });
      setIsModalOpen(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4 page-enter overflow-x-hidden">
      {/* Header */}
      <header className="flex flex-col gap-3 px-1 md:px-2 md:flex-row md:items-center md:justify-between">
        <h2 className="text-xl md:text-3xl font-black">Pacientes</h2>
        <div className="flex w-full items-center gap-2 md:w-auto md:flex-none md:gap-3">
          <div className="relative flex-1 min-w-0 md:w-64">
            <div
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              aria-hidden="true"
            >
              <Icons.Search />
            </div>
            <input
              type="text"
              aria-label="Buscar paciente"
              placeholder="Buscar paciente..."
              value={search}
              onChange={(e) => updateSearch(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '3rem' }}
            />
          </div>
          <button 
            type="button"
            aria-label="Adicionar paciente"
            onClick={() => setIsModalOpen(true)}
            className="icon-button text-white shadow-lg active-touch shrink-0"
            style={{ background: palette.hex }}
          >
            <Icons.PlusCircle />
          </button>
        </div>
      </header>

      {/* Patients Grid */}
      <div className="stagger-list grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-6 px-1">
        {filteredPatients.length > 0 ? (
          filteredPatients.map(patient => (
            <button
              key={patient.id}
              type="button"
              onClick={() => onSelectPatient(patient)}
              className="card-elevated p-5 text-left active-touch hover:shadow-elevation-lg transition-shadow"
            >
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-black text-lg mb-3"
                style={{ background: palette.hex }}
              >
                {patient.name.charAt(0).toUpperCase()}
              </div>
              <p className="font-black text-sm truncate">{patient.name}</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                {patient.notes?.length || 0} evoluções
              </p>
            </button>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <div 
              className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ background: `${palette.hex}15` }}
            >
              <div style={{ color: palette.hex }}>
                <Icons.Users />
              </div>
            </div>
            <p className="font-bold text-muted-foreground">
              {search ? 'Nenhum paciente encontrado' : 'Nenhum paciente cadastrado'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {search ? 'Tente outra busca' : 'Toque no + para adicionar'}
            </p>
          </div>
        )}
      </div>

      <AppDialog
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Novo Paciente"
        description="Cadastre os dados essenciais para organizar o prontuário."
        className="md:max-w-md"
      >
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleAddPatient();
          }}
        >
          <div className="space-y-2">
            <label htmlFor="patient-name" className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">
              Nome do Paciente *
            </label>
            <input
              id="patient-name"
              type="text"
              value={newPatient.name}
              onChange={(e) => setNewPatient(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Nome completo"
              className="input-field"
              maxLength={200}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="patient-birth-date" className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">
              Data de Nascimento
            </label>
            <input
              id="patient-birth-date"
              type="date"
              value={newPatient.birthDate}
              onChange={(e) => setNewPatient(prev => ({ ...prev, birthDate: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="patient-responsible" className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">
              Responsável (se menor)
            </label>
            <input
              id="patient-responsible"
              type="text"
              value={newPatient.responsibleName}
              onChange={(e) => setNewPatient(prev => ({ ...prev, responsibleName: e.target.value }))}
              placeholder="Nome do responsável"
              className="input-field"
              maxLength={200}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="patient-phone" className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">
              Telefone
            </label>
            <input
              id="patient-phone"
              type="tel"
              value={newPatient.responsiblePhone}
              onChange={(e) => setNewPatient(prev => ({ ...prev, responsiblePhone: e.target.value }))}
              placeholder="(00) 00000-0000"
              className="input-field"
              maxLength={20}
            />
          </div>

          <button
            type="submit"
            disabled={!newPatient.name.trim() || isLoading}
            aria-busy={isLoading}
            className="btn-primary w-full mt-2 text-base md:text-lg disabled:opacity-50"
            style={{ background: palette.hex }}
          >
            {isLoading ? 'Salvando...' : 'Adicionar Paciente'}
          </button>
        </form>
      </AppDialog>
    </div>
  );
};

export default PatientsView;
