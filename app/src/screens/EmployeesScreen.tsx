import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { appTheme } from '../themes/appTheme';

interface Employee {
    id:         number;
    name:       string;
    area:       string;
    shift:      string;
    salary:     string;
    status:     'Activo' | 'Inactivo';
}

const employeesMock: Employee[] = [
    { id: 1, name: 'Diego Estrada Perez', area: 'Oficina', shift: 'Matutino', salary: '$0.00', status: 'Activo' },
    { id: 2, name: 'Eduardo Duud Dydy', area: 'Oficina', shift: 'Matutino', salary: '$0.00', status: 'Activo' },
    { id: 3, name: 'Edu Dhdj Dydy', area: 'Producción', shift: 'Vespertino', salary: '$0.00', status: 'Activo' },
];

export const EmployeesScreen = () => {

    const handleNewEmployee = () => {
        Alert.alert('Nuevo empleado', 'Aquí irá el formulario para crear un nuevo empleado.');
    };

    const handleEdit = (employee: Employee) => {
        Alert.alert('Editar empleado', `Aquí se editará a ${ employee.name }.`);
    };

    const handleDelete = (employee: Employee) => {
        Alert.alert('Eliminar empleado', `Aquí se eliminará a ${ employee.name }.`);
    };

    const renderItem = ({ item }: { item: Employee }) => (
        <View style={ styles.card }>
            <View style={ styles.cardHeader }>
                <View style={ styles.avatar } />
                <View style={ styles.headerTextContainer }>
                    <Text style={ styles.employeeName }>{ item.name }</Text>
                    <Text style={ styles.employeeArea }>{ item.area.toUpperCase() }</Text>
                </View>
            </View>

            <View style={ styles.cardBody }>
                <Text style={ styles.label }>Área</Text>
                <Text style={ styles.value }>{ item.area }</Text>

                <Text style={ styles.label }>Turno</Text>
                <Text style={ styles.value }>{ item.shift }</Text>

                <Text style={ styles.label }>Salario</Text>
                <Text style={ styles.value }>{ item.salary }</Text>
            </View>

            <View style={ styles.cardFooter }>
                <View style={ styles.statusChip }>
                    <View style={ styles.statusDot } />
                    <Text style={ styles.statusText }>{ item.status }</Text>
                </View>
                <View style={ styles.actionsContainer }>
                    <TouchableOpacity
                        style={[ styles.actionBtn, styles.editBtn ]}
                        onPress={ () => handleEdit(item) }
                    >
                        <Text style={ styles.actionText }>Editar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[ styles.actionBtn, styles.deleteBtn ]}
                        onPress={ () => handleDelete(item) }
                    >
                        <Text style={ styles.actionText }>Borrar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    return (
        <View style={ appTheme.marginGlobal }>
            <View style={ styles.header }>
                <Text style={ styles.title }>Lista de empleados</Text>
                <TouchableOpacity
                    style={ styles.newEmployeeBtn }
                    onPress={ handleNewEmployee }
                >
                    <Text style={ styles.newEmployeeText }>+ Nuevo empleado</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={ employeesMock }
                keyExtractor={ (item) => item.id.toString() }
                renderItem={ renderItem }
                showsVerticalScrollIndicator={ false }
                contentContainerStyle={ styles.listContent }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        width: '100%',
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#222',
    },
    newEmployeeBtn: {
        backgroundColor: '#5B5FE9',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
    },
    newEmployeeText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    card: {
        backgroundColor: '#F9F9FF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E0E2FF',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatar: {
        height: 48,
        width: 48,
        borderRadius: 24,
        backgroundColor: '#5B5FE9',
        marginRight: 12,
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
        backgroundColor: '#E6F6FF',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 50,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#2ECC71',
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        color: '#2C3E50',
        fontWeight: '500',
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
