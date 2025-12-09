import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, StatusBar, TextInput, ScrollView, Image, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

interface Employee {
  id: number;
  name: string;
  area: string;
  shift: string;
  salary: string;
  status: 'Activo' | 'Inactivo';
  imageUri?: string;
}

type Screen = 'LIST' | 'NEW' | 'EDIT';

const initialEmployees: Employee[] = [
  { id: 1, name: 'Diego Estrada Perez', area: 'Oficina', shift: 'Matutino', salary: '$0.00', status: 'Activo' },
  { id: 2, name: 'Eduardo Duud Dydy', area: 'Oficina', shift: 'Matutino', salary: '$0.00', status: 'Activo' },
  { id: 3, name: 'Edu Dhdj Dydy', area: 'Producción', shift: 'Vespertino', salary: '$0.00', status: 'Activo' },
];

// En web usamos localhost para evitar problemas de mixed-content (https vs http)
// En Android/iOS usamos la IP local de tu PC
const API_BASE = Platform.OS === 'web'
  ? 'http://localhost:4000'
  : 'http://192.168.100.234:4000';

const App = () => {
  const [screen, setScreen] = useState<Screen>('LIST');
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [search, setSearch] = useState<string>('');
  const [imageById, setImageById] = useState<Record<number, string>>({});

  const loadFromApi = async () => {
    try {
      const url = `${API_BASE}/empleados?page=1&limit=100`;
      console.log('Cargando empleados desde API:', url);

      const response = await fetch(url);
      console.log('Respuesta API status:', response.status);

      if (!response.ok) {
        console.error('Error HTTP al cargar empleados:', response.status, response.statusText);
        return;
      }

      const json = await response.json();
      console.log('JSON recibido de empleados:', json);

      const list = Array.isArray(json) ? json : json.data;
      if (!Array.isArray(list)) {
        console.error('La propiedad data no es un arreglo, json.data =', json.data);
        return;
      }

      const mapped: Employee[] = list.map((e: any) => {
          const nombre = e.nombre ?? '';
          const apP = e.apellido_p ?? '';
          const apM = e.apellido_m ?? '';
          const fullName = `${nombre} ${apP} ${apM}`.trim() || nombre || 'Empleado';

          const salarioNum = typeof e.salarioDiario === 'number' ? e.salarioDiario : Number(e.salarioDiario) || 0;

          return {
            id: e.id_empleado,
            name: fullName,
            area: String(e.area ?? ''),
            shift: String(e.turno ?? ''),
            salary: `$${salarioNum.toFixed(2)}`,
            status: e.activo ? 'Activo' : 'Inactivo',
            imageUri: imageById[e.id_empleado],
          } as Employee;
        });

      console.log('Empleados mapeados, cantidad:', mapped.length);
      setEmployees(mapped);
    } catch (error) {
      console.error('Error cargando empleados desde API:', error);
    }
  };

  useEffect(() => {
    loadFromApi();
  }, []);

  const handleNewEmployee = () => {
    setEditingEmployee(null);
    setScreen('NEW');
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setScreen('EDIT');
  };

  const handleDelete = (employee: Employee) => {
    Alert.alert(
      'Eliminar empleado',
      `¿Seguro que deseas eliminar a ${employee.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            setEmployees(prev => prev.filter(e => e.id !== employee.id));
          },
        },
      ],
    );
  };

  const handleSubmitForm = async (data: Omit<Employee, 'id'>) => {
    try {
      const cleanSalary = String(data.salary).replace(/[^0-9.]/g, '');
      const salarioDiario = Number(cleanSalary) || 0;

      const areaApi = data.area.toUpperCase().trim();
      const turnoApi = data.shift.toUpperCase().trim();
      const activo = data.status === 'Activo';

      // Separar el nombre completo en nombre y apellidos para cumplir el DTO del backend
      const parts = data.name.trim().split(/\s+/).filter(Boolean);
      let nombre = parts[0] ?? 'Empleado';
      let apellido_p = parts[1] ?? 'Generico';
      let apellido_m = parts.slice(2).join(' ') || 'Apellido';

      // Asegurar longitud mínima de 3 caracteres
      const ensureMin3 = (s: string) => (s.length >= 3 ? s : (s + '___').slice(0, 3));
      nombre = ensureMin3(nombre);
      apellido_p = ensureMin3(apellido_p);
      apellido_m = ensureMin3(apellido_m);

      if (screen === 'NEW') {
        const payload = {
          nombre,
          apellido_p,
          apellido_m,
          area: areaApi,
          turno: turnoApi,
          salarioDiario,
          activo,
          produccion: [],
          asistencia: [],
        };

        const resp = await fetch(`${API_BASE}/empleados`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!resp.ok) {
          const errorText = await resp.text().catch(() => '');
          console.error('Error creando empleado. Status:', resp.status, 'Body:', errorText);
          Alert.alert('Error', 'No se pudo crear el empleado en la base de datos');
          return;
        }

        // Asociar la foto seleccionada al nuevo id de empleado (solo en memoria)
        try {
          const created = await resp.json();
          const newId = created?.id_empleado ?? created?.id ?? null;
          if (newId && data.imageUri) {
            setImageById(prev => ({ ...prev, [newId]: data.imageUri as string }));
          }
        } catch {
          // si no se puede leer el JSON, simplemente no asociamos la imagen
        }
      }

      if (screen === 'EDIT' && editingEmployee) {
        const payload = {
          nombre,
          apellido_p,
          apellido_m,
          area: areaApi,
          turno: turnoApi,
          salarioDiario,
          activo,
        };

        const resp = await fetch(`${API_BASE}/empleados/${editingEmployee.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!resp.ok) {
          const errorText = await resp.text().catch(() => '');
          console.error('Error actualizando empleado. Status:', resp.status, 'Body:', errorText);
          Alert.alert('Error', 'No se pudo actualizar el empleado en la base de datos');
          return;
        }

        // Actualizar la foto en memoria para el empleado editado
        if (data.imageUri) {
          setImageById(prev => ({ ...prev, [editingEmployee.id]: data.imageUri as string }));
        }
      }

      await loadFromApi();
    } catch (error) {
      console.error('Error guardando empleado en API:', error);
      Alert.alert('Error', 'Ocurrió un error al guardar el empleado');
    }

    setScreen('LIST');
    setEditingEmployee(null);
  };

  const handleCancelForm = () => {
    setScreen('LIST');
    setEditingEmployee(null);
  };

  const filteredEmployees = useMemo(
    () =>
      employees.filter(e => {
        if (!search.trim()) return true;
        const term = search.toLowerCase();
        return (
          e.name.toLowerCase().includes(term) ||
          e.area.toLowerCase().includes(term) ||
          e.shift.toLowerCase().includes(term)
        );
      }),
    [employees, search],
  );

  const renderItem = ({ item }: { item: Employee }) => {
    const isInactive = item.status === 'Inactivo';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          {item.imageUri ? (
            <Image source={{ uri: item.imageUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitials}>{item.name.charAt(0)}</Text>
            </View>
          )}
          <View style={styles.headerTextContainer}>
            <Text style={styles.employeeName}>{item.name}</Text>
            <Text style={styles.employeeArea}>{item.area.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.label}>Área</Text>
          <Text style={styles.value}>{item.area}</Text>

          <Text style={styles.label}>Turno</Text>
          <Text style={styles.value}>{item.shift}</Text>

          <Text style={styles.label}>Salario</Text>
          <Text style={styles.value}>{item.salary}</Text>
        </View>

        <View style={styles.cardFooter}>
          <View style={[styles.statusChip, isInactive && styles.statusChipInactive]}>
            <View style={[styles.statusDot, isInactive && styles.statusDotInactive]} />
            <Text style={[styles.statusText, isInactive && styles.statusTextInactive]}>{item.status}</Text>
          </View>
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.editBtn]}
            onPress={() => handleEdit(item)}
          >
            <Text style={styles.actionText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => handleDelete(item)}
          >
            <Text style={styles.actionText}>Borrar</Text>
          </TouchableOpacity>
        </View>
        </View>
      </View>
    );
  };

  if (screen === 'LIST') {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.header}>
          <View>
            <Text style={styles.appTitle}>EmpleadoNavigator</Text>
            <Text style={styles.title}>Lista de empleados</Text>
          </View>
          <TouchableOpacity style={styles.newEmployeeBtn} onPress={handleNewEmployee}>
            <Text style={styles.newEmployeeText}>+ Nuevo</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Buscar por nombre, área o turno"
            placeholderTextColor="#9BA0C0"
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />
        </View>

        <FlatList
          data={filteredEmployees}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      </View>
    );
  }

  const isEdit = screen === 'EDIT' && editingEmployee;
  const initialValues: Omit<Employee, 'id'> = isEdit
    ? {
        name: editingEmployee!.name,
        area: editingEmployee!.area,
        shift: editingEmployee!.shift,
        salary: editingEmployee!.salary,
        status: editingEmployee!.status,
        imageUri: editingEmployee!.imageUri,
      }
    : {
        name: '',
        area: '',
        shift: '',
        salary: '',
        status: 'Activo',
        imageUri: undefined,
      };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <EmployeeForm
        mode={isEdit ? 'EDIT' : 'NEW'}
        initialValues={initialValues}
        onSubmit={handleSubmitForm}
        onCancel={handleCancelForm}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#E5EDFF',
    paddingTop: 16,
  },
  header: {
    width: '100%',
    paddingHorizontal: 20,
    paddingBottom: 16,
    paddingTop: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#212A4D',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  appTitle: {
    fontSize: 14,
    color: '#A3B5FF',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  newEmployeeBtn: {
    backgroundColor: '#F97316',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  newEmployeeText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 12,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  searchInput: {
    backgroundColor: 'white',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#CBD5FF',
    fontSize: 13,
  },
  card: {
    backgroundColor: '#F4F6FF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarImage: {
    height: 48,
    width: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  avatarPlaceholder: {
    height: 48,
    width: 48,
    borderRadius: 24,
    marginRight: 12,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    color: 'white',
    fontWeight: '700',
    fontSize: 18,
  },
  headerTextContainer: {
    flex: 1,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },
  employeeArea: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  cardBody: {
    marginBottom: 12,
  },
  label: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
  },
  value: {
    fontSize: 13,
    color: '#333',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 50,
  },
  statusChipInactive: {
    backgroundColor: '#FEE2E2',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 6,
  },
  statusDotInactive: {
    backgroundColor: '#EF4444',
  },
  statusText: {
    fontSize: 12,
    color: '#166534',
    fontWeight: '600',
  },
  statusTextInactive: {
    color: '#991B1B',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginLeft: 8,
  },
  editBtn: {
    backgroundColor: '#FFF3CD',
  },
  deleteBtn: {
    backgroundColor: '#FDE2E4',
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
});

interface EmployeeFormProps {
  mode: 'NEW' | 'EDIT';
  initialValues: Omit<Employee, 'id'>;
  onSubmit: (data: Omit<Employee, 'id'>) => void;
  onCancel: () => void;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ mode, initialValues, onSubmit, onCancel }) => {
  const [name, setName] = useState(initialValues.name);
  const [area, setArea] = useState(initialValues.area);
  const [shift, setShift] = useState(initialValues.shift);
  const [salary, setSalary] = useState(initialValues.salary);
  const [status, setStatus] = useState<'Activo' | 'Inactivo'>(initialValues.status);
  const [imageUri, setImageUri] = useState<string | undefined>(initialValues.imageUri);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Se necesita acceso a la galería para seleccionar una foto.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Validación', 'El nombre es obligatorio');
      return;
    }

    onSubmit({ name, area, shift, salary, status, imageUri });
  };

  return (
    <ScrollView contentContainerStyle={formStyles.container}>
      <Text style={formStyles.title}>{mode === 'NEW' ? 'Nuevo empleado' : 'Editar empleado'}</Text>

      <Text style={formStyles.label}>Foto del empleado</Text>
      <View style={formStyles.photoRow}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={formStyles.photoPreview} />
        ) : (
          <View style={formStyles.photoPlaceholder}>
            <Text style={formStyles.photoPlaceholderText}>Sin foto</Text>
          </View>
        )}
        <TouchableOpacity style={formStyles.photoBtn} onPress={pickImage}>
          <Text style={formStyles.photoBtnText}>Seleccionar foto</Text>
        </TouchableOpacity>
      </View>

      <Text style={formStyles.label}>Nombre completo</Text>
      <TextInput
        style={formStyles.input}
        placeholder="Nombre del empleado"
        value={name}
        onChangeText={setName}
      />

      <Text style={formStyles.label}>Área</Text>
      <TextInput
        style={formStyles.input}
        placeholder="Oficina, Producción, etc."
        value={area}
        onChangeText={setArea}
      />

      <Text style={formStyles.label}>Turno</Text>
      <TextInput
        style={formStyles.input}
        placeholder="Matutino, Vespertino, etc."
        value={shift}
        onChangeText={setShift}
      />

      <Text style={formStyles.label}>Salario</Text>
      <TextInput
        style={formStyles.input}
        placeholder="$0.00"
        value={salary}
        onChangeText={setSalary}
        keyboardType="numeric"
      />

      <Text style={formStyles.label}>Estado</Text>
      <View style={formStyles.statusRow}>
        <TouchableOpacity
          style={[formStyles.statusOption, status === 'Activo' && formStyles.statusOptionActive]}
          onPress={() => setStatus('Activo')}
        >
          <Text style={[formStyles.statusOptionText, status === 'Activo' && formStyles.statusOptionTextActive]}>Activo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[formStyles.statusOption, status === 'Inactivo' && formStyles.statusOptionInactive]}
          onPress={() => setStatus('Inactivo')}
        >
          <Text style={[formStyles.statusOptionText, status === 'Inactivo' && formStyles.statusOptionTextInactive]}>Inactivo</Text>
        </TouchableOpacity>
      </View>

      <View style={formStyles.buttonsRow}>
        <TouchableOpacity style={formStyles.cancelBtn} onPress={onCancel}>
          <Text style={formStyles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={formStyles.saveBtn} onPress={handleSave}>
          <Text style={formStyles.saveText}>Guardar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const formStyles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 40,
    backgroundColor: '#F2F3FF',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#222',
    textAlign: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#555',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#D0D3FF',
  },
  statusRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  statusOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D0D3FF',
    alignItems: 'center',
    marginRight: 8,
  },
  statusOptionActive: {
    backgroundColor: '#E6F6FF',
    borderColor: '#2ECC71',
  },
  statusOptionInactive: {
    backgroundColor: '#FDE2E4',
    borderColor: '#E74C3C',
  },
  statusOptionText: {
    fontSize: 13,
    color: '#555',
  },
  statusOptionTextActive: {
    color: '#cc2e2eff',
    fontWeight: '600',
  },
  statusOptionTextInactive: {
    color: '#E74C3C',
    fontWeight: '600',
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D0D3FF',
    alignItems: 'center',
    marginRight: 8,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: '#5B5FE9',
    alignItems: 'center',
    marginLeft: 8,
  },
  cancelText: {
    color: '#555',
    fontWeight: '600',
  },
  saveText: {
    color: 'white',
    fontWeight: '700',
  },
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  photoPreview: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 12,
  },
  photoPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E0E7FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  photoPlaceholderText: {
    fontSize: 10,
    color: '#4B5563',
  },
  photoBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5FF',
    backgroundColor: 'white',
  },
  photoBtnText: {
    fontSize: 13,
    color: '#1F2937',
    fontWeight: '600',
  },
});

export default App;
