import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Error caught by boundary:', error, errorInfo);
        this.setState({
            error,
            errorInfo,
        });
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
    };

    render() {
        if (this.state.hasError) {
            return (
                <LinearGradient
                    colors={['#0a0a0a', '#1a1a2e', '#16213e']}
                    style={styles.container}
                >
                    <View style={styles.content}>
                        <Text style={styles.title}>SYSTEM ERROR</Text>
                        <Text style={styles.subtitle}>AN UNEXPECTED ERROR OCCURRED</Text>

                        <View style={styles.errorCard}>
                            <Text style={styles.errorTitle}>ERROR DETAILS:</Text>
                            <Text style={styles.errorText}>
                                {this.state.error?.toString() || 'Unknown error'}
                            </Text>
                        </View>

                        <TouchableOpacity style={styles.button} onPress={this.handleReset}>
                            <Text style={styles.buttonText}>RETRY</Text>
                        </TouchableOpacity>

                        {__DEV__ && this.state.errorInfo && (
                            <View style={styles.debugCard}>
                                <Text style={styles.debugTitle}>DEBUG INFO:</Text>
                                <Text style={styles.debugText}>
                                    {this.state.errorInfo.componentStack}
                                </Text>
                            </View>
                        )}
                    </View>
                </LinearGradient>
            );
        }

        return this.props.children;
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#ff4444',
        letterSpacing: 4,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 14,
        color: '#ffffff',
        letterSpacing: 1,
        marginBottom: 30,
    },
    errorCard: {
        backgroundColor: 'rgba(255, 68, 68, 0.1)',
        borderWidth: 1,
        borderColor: '#ff4444',
        borderRadius: 12,
        padding: 20,
        marginBottom: 30,
        width: '100%',
        maxWidth: 400,
    },
    errorTitle: {
        fontSize: 12,
        color: '#ff4444',
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 10,
    },
    errorText: {
        fontSize: 14,
        color: '#ffffff',
        lineHeight: 20,
    },
    button: {
        backgroundColor: '#00d4ff',
        borderRadius: 8,
        padding: 15,
        alignItems: 'center',
        minWidth: 200,
    },
    buttonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    debugCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: '#333',
        borderRadius: 8,
        padding: 15,
        marginTop: 20,
        width: '100%',
        maxWidth: 400,
        maxHeight: 200,
    },
    debugTitle: {
        fontSize: 10,
        color: '#888',
        fontWeight: 'bold',
        marginBottom: 8,
    },
    debugText: {
        fontSize: 10,
        color: '#666',
        fontFamily: 'monospace',
    },
});
