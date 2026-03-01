import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

interface BookRequestData {
    bookName: string;
    authorName: string;
    requestDate: string;
    isbn?: string;
    genre?: string;
    notes?: string;
}

interface BookRequestFormProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (data: BookRequestData) => void;
}

export const BookRequestForm: React.FC<BookRequestFormProps> = ({
    visible,
    onClose,
    onSubmit,
}) => {
    const [formData, setFormData] = useState<BookRequestData>({
        bookName: '',
        authorName: '',
        requestDate: new Date().toISOString().split('T')[0],
        isbn: '',
        genre: '',
        notes: '',
    });

    const [errors, setErrors] = useState<Partial<BookRequestData>>({});

    const validateForm = () => {
        const newErrors: Partial<BookRequestData> = {};

        if (!formData.bookName.trim()) {
            newErrors.bookName = 'Book name is required';
        }

        if (!formData.authorName.trim()) {
            newErrors.authorName = 'Author name is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateForm()) {
            onSubmit(formData);
            setFormData({
                bookName: '',
                authorName: '',
                requestDate: new Date().toISOString().split('T')[0],
                isbn: '',
                genre: '',
                notes: '',
            });
            setErrors({});
        }
    };

    const updateField = (field: keyof BookRequestData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Request a Book</Text>
                    <TouchableOpacity onPress={handleSubmit} style={styles.doneButton}>
                        <Text style={styles.doneText}>Done</Text>
                    </TouchableOpacity>
                </View>

                {/* Form */}
                <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
                    {/* Required Fields */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Required Information</Text>

                        <View style={styles.fieldContainer}>
                            <Text style={styles.label}>Book Name *</Text>
                            <TextInput
                                style={[styles.input, errors.bookName && styles.inputError]}
                                value={formData.bookName}
                                onChangeText={(value) => updateField('bookName', value)}
                                placeholder="Enter book name"
                                placeholderTextColor="#999"
                            />
                            {errors.bookName && <Text style={styles.errorText}>{errors.bookName}</Text>}
                        </View>

                        <View style={styles.fieldContainer}>
                            <Text style={styles.label}>Author Name *</Text>
                            <TextInput
                                style={[styles.input, errors.authorName && styles.inputError]}
                                value={formData.authorName}
                                onChangeText={(value) => updateField('authorName', value)}
                                placeholder="Enter author name"
                                placeholderTextColor="#999"
                            />
                            {errors.authorName && <Text style={styles.errorText}>{errors.authorName}</Text>}
                        </View>

                        <View style={styles.fieldContainer}>
                            <Text style={styles.label}>Request Date</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.requestDate}
                                editable={false}
                                placeholder="Today"
                                placeholderTextColor="#999"
                            />
                        </View>
                    </View>

                    {/* Optional Fields */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Additional Information (Optional)</Text>

                        <View style={styles.fieldContainer}>
                            <Text style={styles.label}>ISBN</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.isbn}
                                onChangeText={(value) => updateField('isbn', value)}
                                placeholder="Enter ISBN number"
                                placeholderTextColor="#999"
                                keyboardType="numeric"
                            />
                        </View>

                        <View style={styles.fieldContainer}>
                            <Text style={styles.label}>Genre</Text>
                            <TextInput
                                style={styles.input}
                                value={formData.genre}
                                onChangeText={(value) => updateField('genre', value)}
                                placeholder="Enter genre (e.g., Fiction, Non-fiction)"
                                placeholderTextColor="#999"
                            />
                        </View>

                        <View style={styles.fieldContainer}>
                            <Text style={styles.label}>Notes</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                value={formData.notes}
                                onChangeText={(value) => updateField('notes', value)}
                                placeholder="Add any additional notes about your request..."
                                placeholderTextColor="#999"
                                multiline
                                numberOfLines={4}
                                textAlignVertical="top"
                            />
                        </View>
                    </View>

                    {/* Info Section */}
                    <View style={styles.infoSection}>
                        <View style={styles.infoItem}>
                            <Ionicons name="information-circle-outline" size={20} color="#A28D4F" />
                            <Text style={styles.infoText}>
                                Your request will be reviewed by our library team. You'll receive a notification when the status changes.
                            </Text>
                        </View>
                    </View>
                </ScrollView>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5E5',
    },
    cancelButton: {
        paddingVertical: 8,
        paddingHorizontal: 12,
    },
    cancelText: {
        fontSize: 16,
        color: '#666',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000',
    },
    doneButton: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: '#A28D4F',
        borderRadius: 20,
    },
    doneText: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '600',
    },
    formContainer: {
        flex: 1,
        paddingHorizontal: 20,
    },
    section: {
        marginTop: 30,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#000',
        marginBottom: 20,
    },
    fieldContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#E5E5E5',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        color: '#000',
        backgroundColor: '#FAFAFA',
    },
    inputError: {
        borderColor: '#FF6B6B',
    },
    textArea: {
        height: 100,
    },
    errorText: {
        fontSize: 12,
        color: '#FF6B6B',
        marginTop: 4,
    },
    infoSection: {
        marginTop: 30,
        marginBottom: 40,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: '#FFF9E6',
        padding: 16,
        borderRadius: 12,
        gap: 12,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
});
